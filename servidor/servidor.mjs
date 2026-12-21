/**
 * xv-galaxia · servidor de la confirmación (E0 · pedido del usuario, 2026-12-20)
 *
 * Qué hace (y nada más):
 *   POST /api/rsvp     → guarda una confirmación (nombre, apellido, ¿venís? sí/no)
 *   GET  /api/cielo    → devuelve SOLO totales: {estrellas, temas}
 *   POST /api/musica   → guarda el tema elegido por un invitado
 *   GET  /admin?llave= → listado en HTML (para el anfitrión) + CSV
 *   GET  /admin/lista.csv?llave=  → confirmaciones (CSV)
 *   GET  /admin/musica.csv?llave= → temas propuestos (CSV)
 *   GET  /admin/lista.xlsx?llave=  → confirmaciones (Excel)
 *   GET  /admin/musica.xlsx?llave= → temas propuestos (Excel)
 *   GET  /salud        → {ok:true}
 *
 * Reglas duras:
 * - Cero dependencias (sólo node:). Cero base de datos: JSON con escritura atómica.
 * - Los nombres de invitados NUNCA salen por la API pública (sólo el total).
 * - Sólo acepta pedidos desde los orígenes permitidos (CORS) y frena por IP.
 * - La llave de /admin vive fuera del repo (variable de entorno o datos/llave.txt).
 */
import { createServer } from 'node:http'
import { timingSafeEqual, createHash, randomBytes } from 'node:crypto'
import {
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
  existsSync,
  chmodSync,
} from 'node:fs'
import { armarXlsx } from './xlsx.mjs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { avisar } from './mail.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DATOS = process.env.DATOS || join(AQUI, 'datos')
const PUERTO = Number(process.env.PUERTO || 5198)
const HOST = process.env.HOST || '127.0.0.1'
const ORIGENES = (
  process.env.ORIGENES ||
  'https://galaxia.orangetech.com.ar,http://localhost:5199,http://localhost:4173'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

const ARCHIVO_RSVP = join(DATOS, 'rsvp.json')
const ARCHIVO_MUSICA = join(DATOS, 'musica.json')

mkdirSync(DATOS, { recursive: true, mode: 0o700 })

/* ── Llave de administración ──────────────────────────────────────────────── */
function llaveAdmin() {
  if (process.env.LLAVE_ADMIN) return process.env.LLAVE_ADMIN
  const archivo = join(DATOS, 'llave.txt')
  try {
    if (existsSync(archivo)) return readFileSync(archivo, 'utf8').trim()
  } catch {
    /* sigue */
  }
  const nueva = randomBytes(24).toString('base64url')
  try {
    writeFileSync(archivo, nueva + '\n', { mode: 0o600 })
    chmodSync(archivo, 0o600)
  } catch {
    /* sin permiso para escribir la llave: se usa la de memoria */
  }
  return nueva
}

const LLAVE = llaveAdmin()

function llaveCorrecta(dada) {
  if (!dada || !LLAVE) return false
  const a = createHash('sha256').update(String(dada)).digest()
  const b = createHash('sha256').update(String(LLAVE)).digest()
  return timingSafeEqual(a, b)
}

/* ── Almacenamiento: JSON con escritura atómica ───────────────────────────── */
function leer(archivo, porDefecto) {
  try {
    return JSON.parse(readFileSync(archivo, 'utf8'))
  } catch {
    return porDefecto
  }
}

function escribir(archivo, datos) {
  const tmp = `${archivo}.${process.pid}.tmp`
  writeFileSync(tmp, JSON.stringify(datos, null, 2), { mode: 0o600 })
  renameSync(tmp, archivo)
}

const rsvps = () => leer(ARCHIVO_RSVP, { personas: [] })
const temas = () => leer(ARCHIVO_MUSICA, { temas: [] })

/* ── Texto ────────────────────────────────────────────────────────────────── */
function normalizar(s) {
  return String(s)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

function limpio(s) {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim()
}

function nombreValido(s) {
  // Letras (con tildes), apóstrofo, punto, guión y espacio. 2–40.
  return /^[\p{L}\p{M}][\p{L}\p{M}' .-]{1,39}$/u.test(s)
}

function escaparHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function fechaLegible(iso) {
  const d = new Date(iso)
  const dos = (n) => String(n).padStart(2, '0')
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`
}

/* ── HTTP: respuestas y CORS ──────────────────────────────────────────────── */
function cors(req, res) {
  const origen = req.headers.origin
  if (origen && ORIGENES.includes(origen)) {
    res.setHeader('Access-Control-Allow-Origin', origen)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    res.setHeader('Access-Control-Max-Age', '600')
  }
}

function json(res, codigo, cuerpo) {
  const texto = JSON.stringify(cuerpo)
  res.writeHead(codigo, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Length': Buffer.byteLength(texto),
  })
  res.end(texto)
}

function ipDe(req) {
  const cf = req.headers['cf-connecting-ip']
  if (typeof cf === 'string' && cf) return cf
  return req.socket.remoteAddress || 'desconocida'
}

/* ── Freno por IP: ventana de 60 s ────────────────────────────────────────── */
const golpes = new Map()

function frenado(req, res, maximo, ambito) {
  // La cuenta va por IP y por endpoint: agotar /api/rsvp no bloquea /api/musica.
  const ip = `${ipDe(req)}|${ambito}`
  const ahora = Date.now()
  const reg = golpes.get(ip)
  if (!reg || ahora > reg.hasta) {
    golpes.set(ip, { n: 1, hasta: ahora + 60_000 })
    if (golpes.size > 5000) {
      for (const [k, v] of golpes) if (ahora > v.hasta) golpes.delete(k)
    }
    return false
  }
  reg.n += 1
  if (reg.n > maximo) {
    res.setHeader('Retry-After', '60')
    json(res, 429, { ok: false, error: 'demasiados intentos, probá en un minuto' })
    return true
  }
  return false
}

/* ── Cuerpo JSON (≤ 2 KB) ─────────────────────────────────────────────────── */
function leerCuerpo(req, res) {
  return new Promise((resolve) => {
    let largo = 0
    const partes = []
    req.on('data', (c) => {
      largo += c.length
      if (largo > 2048) {
        res.setHeader('Connection', 'close')
        json(res, 413, { ok: false, error: 'cuerpo demasiado grande' })
        req.destroy()
        resolve(null)
        return
      }
      partes.push(c)
    })
    req.on('end', () => {
      if (!partes.length) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(partes).toString('utf8')))
      } catch {
        json(res, 400, { ok: false, error: 'json inválido' })
        resolve(null)
      }
    })
    req.on('error', () => resolve(null))
  })
}

/* ── POST /api/rsvp ───────────────────────────────────────────────────────── */
async function postRsvp(req, res) {
  const cuerpo = await leerCuerpo(req, res)
  if (!cuerpo) return

  const datos = rsvps()
  const estrellas = () => datos.personas.filter((p) => p.asistencia === 'si').length

  // Campo trampa: si viene lleno, es un bot. Se responde como si nada.
  if (typeof cuerpo.hp === 'string' && cuerpo.hp.trim() !== '') {
    json(res, 200, { ok: true, estrellas: estrellas() })
    return
  }

  const nombre = limpio(cuerpo.nombre)
  const apellido = limpio(cuerpo.apellido)
  const asistencia = cuerpo.asistencia === 'no' ? 'no' : cuerpo.asistencia === 'si' ? 'si' : ''

  if (!nombreValido(nombre) || !nombreValido(apellido)) {
    json(res, 400, { ok: false, error: 'nombre y apellido: entre 2 y 40 letras' })
    return
  }
  if (!asistencia) {
    json(res, 400, { ok: false, error: 'falta si venís o no' })
    return
  }

  const clave = normalizar(`${apellido} ${nombre}`)
  /* D-95 · Una confirmación por dispositivo: si viene `dispositivo` y ese
     navegador ya había confirmado con otro nombre, se saca su fila anterior
     antes de seguir (una estrella por celular; cambiar de nombre reemplaza). */
  const disp =
    typeof cuerpo.dispositivo === 'string'
      ? cuerpo.dispositivo.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
      : ''
  if (disp) {
    const mio = datos.personas.find((p) => p.dispositivo === disp)
    if (mio && mio.clave !== clave) {
      datos.personas = datos.personas.filter((p) => p !== mio)
    }
  }
  const existente = datos.personas.find((p) => p.clave === clave)
  const antes = existente ? existente.asistencia : null
  const ahora = new Date().toISOString()

  if (existente) {
    // Confirma dos veces: se actualiza, no se duplica.
    existente.asistencia = asistencia
    existente.actualizado = ahora
    if (disp) existente.dispositivo = disp
  } else {
    const fila = {
      clave,
      nombre,
      apellido,
      asistencia,
      fecha: ahora,
    }
    if (disp) fila.dispositivo = disp
    datos.personas.push(fila)
  }
  escribir(ARCHIVO_RSVP, datos)

  const total = estrellas()
  json(res, 200, { ok: true, estrellas: Math.min(total, TOPE_ESTRELLAS) })

  // Aviso al anfitrión: sólo si cambió de estado a "sí" (o es nueva y dice "si").
  if (asistencia === 'si' && antes !== 'si') {
    avisar({ nombre, apellido, estrellas: total }).catch(() => {})
  }
}

/* ── GET /api/cielo ───────────────────────────────────────────────────────── */
/* N2 · La API pública sólo devuelve el TOPE que dibuja las luces (9 estrellas
   del asterismo, 10 chispas del cometa). Los totales reales se ven únicamente
   en /admin (con la llave). */
const TOPE_ESTRELLAS = 9
const TOPE_TEMAS = 10
function getCielo(_req, res) {
  const p = rsvps().personas
  json(res, 200, {
    estrellas: Math.min(p.filter((x) => x.asistencia === 'si').length, TOPE_ESTRELLAS),
    temas: Math.min(temas().temas.length, TOPE_TEMAS),
  })
}

/* ── POST /api/musica ─────────────────────────────────────────────────────── */
async function postMusica(req, res) {
  const cuerpo = await leerCuerpo(req, res)
  if (!cuerpo) return

  const datos = temas()
  if (typeof cuerpo.hp === 'string' && cuerpo.hp.trim() !== '') {
    json(res, 200, { ok: true, temas: Math.min(datos.temas.length, TOPE_TEMAS) })
    return
  }

  const tema = limpio(cuerpo.tema).slice(0, 120)
  const artista = limpio(cuerpo.artista).slice(0, 120)
  const url = typeof cuerpo.url === 'string' && /^https:\/\//.test(cuerpo.url) ? cuerpo.url.slice(0, 400) : ''

  if (tema.length < 1 || artista.length < 1) {
    json(res, 400, { ok: false, error: 'faltan tema o artista' })
    return
  }

  /* D-93 · Un tema por dispositivo: si viene `dispositivo`, su tema anterior se
     saca antes de sumar el nuevo (cambiar de tema reemplaza, no acumula). */
  const disp =
    typeof cuerpo.dispositivo === 'string'
      ? cuerpo.dispositivo.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
      : ''

  const clave = normalizar(`${artista} ${tema}`)
  if (disp) {
    const mio = datos.temas.find((t) => t.dispositivo === disp)
    if (mio && mio.clave !== clave) {
      datos.temas = datos.temas.filter((t) => t !== mio)
    }
  }
  const existente = datos.temas.find((t) => t.clave === clave)
  const ahora = new Date().toISOString()
  if (existente) {
    existente.actualizado = ahora
    if (disp && !existente.dispositivo) existente.dispositivo = disp
  } else {
    const fila = { clave, tema, artista, url, fecha: ahora }
    if (disp) fila.dispositivo = disp
    datos.temas.push(fila)
  }
  escribir(ARCHIVO_MUSICA, datos)
  json(res, 200, { ok: true, temas: Math.min(datos.temas.length, TOPE_TEMAS) })
}

/* ── Admin: listado HTML + CSV ────────────────────────────────────────────── */
function csv(valor) {
  const s = String(valor ?? '').replace(/"/g, '""')
  return /[";\n]/.test(s) ? `"${s}"` : s
}

function getAdmin(req, res, url) {
  const llave = url.searchParams.get('llave') || ''
  if (!llaveCorrecta(llave)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('no existe')
    return
  }
  const r = [...rsvps().personas].sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
  const t = [...temas().temas].sort((a, b) => (a.fecha < b.fecha ? -1 : 1))
  const si = r.filter((p) => p.asistencia === 'si').length
  const no = r.length - si

  if (url.pathname === '/admin/lista.csv') {
    const lineas = ['fecha,apellido,nombre,asistencia']
    for (const p of r) {
      lineas.push(
        [p.fecha, csv(p.apellido), csv(p.nombre), p.asistencia === 'si' ? 'si' : 'no'].join(','),
      )
    }
    const texto = '\uFEFF' + lineas.join('\r\n') + '\r\n'
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="confirmaciones.csv"',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    })
    res.end(texto)
    return
  }

  if (url.pathname === '/admin/lista.xlsx') {
    const filas = [['Fecha', 'Apellido', 'Nombre', '¿Viene?']]
    for (const p of r) {
      filas.push([
        p.fecha,
        p.apellido,
        p.nombre,
        p.asistencia === 'si' ? 'Sí' : 'No',
      ])
    }
    const xlsx = armarXlsx('Confirmaciones', filas)
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="confirmaciones.xlsx"',
      'Content-Length': String(xlsx.length),
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    })
    res.end(xlsx)
    return
  }

  if (url.pathname === '/admin/musica.xlsx') {
    const filas = [['Fecha', 'Artista', 'Tema', 'Link']]
    for (const m of t) filas.push([m.fecha, m.artista, m.tema, m.url])
    const xlsx = armarXlsx('Temas', filas)
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="temas.xlsx"',
      'Content-Length': String(xlsx.length),
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    })
    res.end(xlsx)
    return
  }

  if (url.pathname === '/admin/musica.csv') {
    const lineas = ['fecha,artista,tema,url']
    for (const m of t) {
      lineas.push([m.fecha, csv(m.artista), csv(m.tema), csv(m.url)].join(','))
    }
    const texto = '\uFEFF' + lineas.join('\r\n') + '\r\n'
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="temas.csv"',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    })
    res.end(texto)
    return
  }

  const l = llave
  const filas = r
    .map(
      (p) => `<tr><td>${fechaLegible(p.fecha)}</td><td>${escaparHtml(p.apellido)}, ${escaparHtml(p.nombre)}</td><td class="${p.asistencia === 'si' ? 'si' : 'no'}">${p.asistencia === 'si' ? 'Sí' : 'No'}</td></tr>`,
    )
    .join('\n')
  const filasMusica = t
    .map(
      (m) => `<tr><td>${fechaLegible(m.fecha)}</td><td>${escaparHtml(m.artista)}</td><td>${escaparHtml(m.tema)}</td></tr>`,
    )
    .join('\n')

  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">
<title>Confirmaciones · xv-galaxia</title>
<style>
  body{font:15px/1.45 system-ui,sans-serif;margin:24px;background:#fff;color:#111}
  h1{font-size:1.2rem;margin:0 0 4px} h2{font-size:1rem;margin:28px 0 6px}
  .tot{font-size:1.05rem;margin:0 0 14px}
  table{border-collapse:collapse;width:100%;max-width:720px}
  td,th{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left}
  .si{color:#0a7a2f} .no{color:#a11}
  a.btn{display:inline-block;margin:0 12px 14px 0;padding:7px 12px;border:1px solid #999;border-radius:6px;text-decoration:none;color:#111}
  @media(prefers-color-scheme:dark){body{background:#111;color:#eee}td,th{border-color:#333}a.btn{color:#eee;border-color:#666}}
</style></head><body>
<h1>Confirmaciones</h1>
<p class="tot"><strong>${si}</strong> estrellas encendidas · ${no} que no vienen · ${r.length} respuestas</p>
<p><a class="btn" href="/admin/lista.xlsx?llave=${encodeURIComponent(l)}">Descargar confirmaciones (Excel)</a>
<a class="btn" href="/admin/musica.xlsx?llave=${encodeURIComponent(l)}">Descargar temas (Excel)</a>
<a class="btn" href="/admin/lista.csv?llave=${encodeURIComponent(l)}">Confirmaciones (CSV)</a>
<a class="btn" href="/admin/musica.csv?llave=${encodeURIComponent(l)}">Temas (CSV)</a>
<a class="btn" href="/admin?llave=${encodeURIComponent(l)}">Actualizar</a></p>
<table><thead><tr><th>Cuándo</th><th>Apellido, Nombre</th><th>¿Viene?</th></tr></thead>
<tbody>
${filas || '<tr><td colspan="3">Todavía nadie confirmó.</td></tr>'}
</tbody></table>
<h2>Temas propuestos (${t.length})</h2>
<table><thead><tr><th>Cuándo</th><th>Artista</th><th>Tema</th></tr></thead>
<tbody>
${filasMusica || '<tr><td colspan="3">Todavía nadie propuso un tema.</td></tr>'}
</tbody></table>
</body></html>`

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
  })
  res.end(html)
}

/* ── Router ───────────────────────────────────────────────────────────────── */
const servidor = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  cors(req, res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  try {
    if (req.method === 'GET' && url.pathname === '/salud') {
      json(res, 200, { ok: true })
      return
    }
    if (req.method === 'GET' && url.pathname === '/api/cielo') {
      if (frenado(req, res, 60, 'cielo')) return
      getCielo(req, res)
      return
    }
    if (req.method === 'POST' && url.pathname === '/api/rsvp') {
      if (frenado(req, res, 12, 'rsvp')) return
      await postRsvp(req, res)
      return
    }
    if (req.method === 'POST' && url.pathname === '/api/musica') {
      if (frenado(req, res, 12, 'musica')) return
      await postMusica(req, res)
      return
    }
    if (req.method === 'GET' && url.pathname.startsWith('/admin')) {
      if (frenado(req, res, 40, 'admin')) return
      getAdmin(req, res, url)
      return
    }
    json(res, 404, { ok: false, error: 'no existe' })
  } catch (err) {
    console.error('error', err)
    if (!res.headersSent) json(res, 500, { ok: false, error: 'error interno' })
    else res.end()
  }
})

servidor.listen(PUERTO, HOST, () => {
  console.log(`xv-galaxia · servidor escuchando en http://${HOST}:${PUERTO}`)
  console.log(`datos: ${DATOS}`)
  console.log(`orígenes: ${ORIGENES.join(', ')}`)
  if (!process.env.LLAVE_ADMIN) {
    console.log(`llave admin (datos/llave.txt): ${LLAVE}`)
  } else {
    console.log('llave admin: (de LLAVE_ADMIN)')
  }
})
