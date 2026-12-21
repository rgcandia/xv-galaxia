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
 *   GET  /admin/datos.xlsx?llave=  → invitados + temas en UN Excel de 2 hojas (A1)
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
import { armarXlsx, armarLibro } from './xlsx.mjs'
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

  if (url.pathname === '/admin/datos.xlsx') {
    const filasInv = [['Fecha', 'Apellido', 'Nombre', '¿Viene?']]
    for (const p of r) filasInv.push([p.fecha, p.apellido, p.nombre, p.asistencia === 'si' ? 'Sí' : 'No'])
    const filasTem = [['Fecha', 'Artista', 'Tema', 'Link']]
    for (const m of t) filasTem.push([m.fecha, m.artista, m.tema, m.url])
    const libro = armarLibro([
      { nombre: 'Invitados', filas: filasInv },
      { nombre: 'Temas', filas: filasTem },
    ])
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="xv-galaxia-datos.xlsx"',
      'Content-Length': String(libro.length),
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    })
    res.end(libro)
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
  const enc = encodeURIComponent(l)
  const ahora = new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(new Date())
  const filas = r
    .map((p) => {
      const ok = p.asistencia === 'si'
      return `<tr><td class="n">${escaparHtml(p.apellido)}, ${escaparHtml(p.nombre)}</td><td class="v"><span class="chip ${ok ? 'si' : 'no'}">${ok ? 'Viene' : 'No viene'}</span></td><td class="f">${fechaLegible(p.fecha)}</td></tr>`
    })
    .join('\n')
  const filasMusica = t
    .map(
      (m) =>
        `<tr><td class="n">${escaparHtml(m.tema)}</td><td class="a">${escaparHtml(m.artista)}</td><td class="f">${fechaLegible(m.fecha)}${m.url ? ` · <a href="${escaparHtml(m.url)}" target="_blank" rel="noopener noreferrer">escuchar</a>` : ''}</td></tr>`,
    )
    .join('\n')

  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#03040a">
<meta name="robots" content="noindex, nofollow">
<title>Mis 15 · Confirmaciones</title>
<style>
  *{box-sizing:border-box}
  :root{color-scheme:dark;--bg:#03040a;--card:#0b132b;--line:rgba(226,232,240,.14);--txt:#e2e8f0;--dim:rgba(226,232,240,.72);--gold:#ffd166;--cyan:#00f0ff;--ok:#93e6b4;--nope:#ffa8a8}
  html{-webkit-text-size-adjust:100%}
  body{margin:0;min-height:100vh;background:radial-gradient(120% 70% at 50% 0%,#111a3a 0%,var(--bg) 62%) no-repeat,var(--bg);color:var(--txt);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;padding:22px 16px 44px}
  main{max-width:860px;margin:0 auto}
  .rotulo{font-size:.75rem;letter-spacing:.22em;text-transform:uppercase;color:var(--gold);margin:0 0 4px}
  h1{font-family:Georgia,'Times New Roman',serif;font-weight:600;font-size:clamp(1.7rem,7vw,2.2rem);line-height:1.1;margin:0 0 4px}
  .sub{color:var(--dim);font-size:.8125rem;margin:0 0 18px}
  .res{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 18px}
  .res>div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}
  .res b{display:block;font-family:Georgia,serif;font-size:1.7rem;line-height:1.1;color:var(--gold)}
  .res span{font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
  .acciones{display:flex;flex-direction:column;gap:10px;margin:0 0 8px}
  .btn{display:flex;align-items:center;justify-content:center;min-height:48px;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:600;border:0}
  .btn:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
  .btn-principal{background:linear-gradient(180deg,#ffe08a,#f5bc4f);color:#1b1405;box-shadow:0 0 24px -8px rgba(255,209,102,.65)}
  .btn-sec{background:transparent;color:var(--txt);border:1px solid var(--line);font-weight:500;min-height:44px}
  .pista{font-size:.75rem;color:var(--dim);margin:0 0 26px;text-align:center}
  h2{font-family:Georgia,serif;font-weight:600;font-size:1.3rem;margin:26px 0 10px}
  h2 small{font-family:system-ui,sans-serif;font-weight:400;font-size:.8125rem;color:var(--dim);margin-left:6px}
  table{width:100%;border-collapse:collapse}
  thead{display:none}
  tbody tr{display:grid;grid-template-columns:1fr auto;grid-template-areas:"n v" "f f";gap:4px 10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 8px}
  table.temas tbody tr{grid-template-areas:"n a" "f f"}
  tbody tr.vacia{display:block;color:var(--dim);text-align:center;font-size:.875rem}
  td{display:block;padding:0;border:0}
  .n{grid-area:n;font-family:Georgia,serif;font-size:1.07rem;font-weight:600}
  .v{grid-area:v}
  .a{grid-area:a;font-size:.875rem;color:var(--dim);text-align:right}
  .f{grid-area:f;font-size:.75rem;color:var(--dim);letter-spacing:.04em}
  .f a{color:var(--cyan)}
  .chip{display:inline-block;font-size:.75rem;font-weight:600;padding:4px 10px;border-radius:999px;white-space:nowrap}
  .chip.si{background:rgba(147,230,180,.14);color:var(--ok)}
  .chip.no{background:rgba(255,168,168,.12);color:var(--nope)}
  @media(min-width:720px){
    body{padding:34px 24px 56px}
    .res{grid-template-columns:repeat(4,1fr)}
    .acciones{flex-direction:row;align-items:center}
    .btn-principal{flex:1}
    .pista{text-align:left}
    table{display:table}
    thead{display:table-header-group}
    tbody tr{display:table-row;background:none;border:0;border-radius:0;margin:0}
    tbody tr.vacia{display:table-row}
    td,th{display:table-cell;padding:9px 10px;border-bottom:1px solid var(--line);text-align:left}
    th{font-size:.75rem;letter-spacing:.14em;text-transform:uppercase;color:var(--dim);font-weight:500}
    td{font-size:.9rem}
    .n{font-family:inherit;font-weight:600;font-size:.9375rem}
    .a{text-align:left}
  }
</style></head><body>
<main>
<p class="rotulo">Panel</p>
<h1>Mis 15 · Confirmaciones</h1>
<p class="sub">Datos al ${escaparHtml(ahora)} (hora argentina)</p>
<div class="res">
  <div><b>${si}</b><span>Estrellas encendidas</span></div>
  <div><b>${no}</b><span>No vienen</span></div>
  <div><b>${r.length}</b><span>Respuestas</span></div>
  <div><b>${t.length}</b><span>Temas propuestos</span></div>
</div>
<div class="acciones">
  <a class="btn btn-principal" href="/admin/datos.xlsx?llave=${enc}">Descargar Excel · invitados + temas</a>
  <a class="btn btn-sec" href="/admin?llave=${enc}">Actualizar</a>
</div>
<p class="pista">Un archivo .xlsx con dos hojas: Invitados y Temas.</p>
<h2>Invitados<small>${r.length}</small></h2>
<table><thead><tr><th>Invitado</th><th>¿Viene?</th><th>Cuándo</th></tr></thead>
<tbody>
${filas || '<tr class="vacia"><td colspan="3">Todavía nadie confirmó.</td></tr>'}
</tbody></table>
<h2>Temas<small>${t.length}</small></h2>
<table class="temas"><thead><tr><th>Tema</th><th>Artista</th><th>Cuándo</th></tr></thead>
<tbody>
${filasMusica || '<tr class="vacia"><td colspan="3">Todavía nadie propuso un tema.</td></tr>'}
</tbody></table>
</main>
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
