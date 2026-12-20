/**
 * E1 · Puente con el servidor propio de la confirmación (`servidor/`, E0).
 *
 * En desarrollo habla con el server local (`localhost:5198`); en producción
 * con `https://galaxia-api.alejndrogcandia.online` (túnel propio del server; se puede pisar con
 * `VITE_API`). La API pública NUNCA devuelve nombres ni totales reales: sólo el tope de luces
 * (`estrellas` ≤ 9, `temas` ≤ 10; N2). Los totales se ven en `/admin`.
 */
const BASE =
  (import.meta.env.VITE_API as string | undefined) ||
  (import.meta.env.DEV ? 'http://localhost:5198' : 'https://galaxia-api.alejndrogcandia.online')

const ESPERA_MS = 9000

async function pedir<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  const ctrl = new AbortController()
  const reloj = window.setTimeout(() => ctrl.abort(), ESPERA_MS)
  try {
    const r = await fetch(BASE + ruta, {
      method: cuerpo ? 'POST' : 'GET',
      headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: ctrl.signal,
    })
    const datos = (await r.json().catch(() => null)) as (T & { ok?: boolean; error?: string }) | null
    if (!r.ok || !datos) {
      throw new Error(datos?.error || `error ${r.status}`)
    }
    return datos
  } finally {
    window.clearTimeout(reloj)
  }
}

export type Asistencia = 'si' | 'no'

export type Confirmacion = {
  nombre: string
  apellido: string
  asistencia: Asistencia
}

/** POST /api/rsvp → {ok, estrellas}. `hp` es el campo trampa (va vacío). */
export async function enviarRsvp(
  datos: Confirmacion & { hp?: string },
): Promise<{ estrellas: number }> {
  /* D-95 · Igual que la música (D-93): la confirmación viaja con el id de este
     navegador, así un celular enciende una sola estrella aunque cambie el nombre. */
  const dispositivo = idDispositivo()
  const r = await pedir<{ ok?: boolean; estrellas: number; error?: string }>('/api/rsvp', {
    ...datos,
    dispositivo,
  })
  if (!r.ok) throw new Error(r.error || 'no se pudo enviar')
  return { estrellas: r.estrellas }
}

/** GET /api/cielo → sólo el tope que dibuja las luces (N2). */
export async function leerCielo(): Promise<{ estrellas: number; temas: number }> {
  const r = await pedir<{ estrellas: number; temas: number }>('/api/cielo')
  return { estrellas: Number(r.estrellas) || 0, temas: Number(r.temas) || 0 }
}

/** POST /api/musica → {ok, temas}. */
const CLAVE_DISPOSITIVO = 'xv-galaxia:dispositivo'

/** D-93 · Id aleatorio de este navegador: con él el servidor reemplaza tu tema
    anterior en vez de sumar otro (un tema por dispositivo). */
export function idDispositivo(): string {
  try {
    let id = localStorage.getItem(CLAVE_DISPOSITIVO)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `d-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
      localStorage.setItem(CLAVE_DISPOSITIVO, id)
    }
    return id
  } catch {
    /* modo privado sin storage: el servidor se comporta como antes (suma) */
    return ''
  }
}

export async function enviarTema(datos: {
  tema: string
  artista: string
  url?: string
  hp?: string
}): Promise<{ temas: number }> {
  const dispositivo = idDispositivo()
  const r = await pedir<{ ok?: boolean; temas: number; error?: string }>('/api/musica', {
    ...datos,
    dispositivo,
  })
  if (!r.ok) throw new Error(r.error || 'no se pudo enviar')
  return { temas: r.temas }
}

/* ── Memoria del invitado en su propio dispositivo ─────────────────────────── */
const CLAVE_RSVP = 'xv-galaxia:rsvp'
const CLAVE_TEMA = 'xv-galaxia:tema'

export type TemaElegido = { tema: string; artista: string }

export function leerTemaElegido(): TemaElegido | null {
  try {
    const crudo = localStorage.getItem(CLAVE_TEMA)
    if (!crudo) return null
    const t = JSON.parse(crudo) as Partial<TemaElegido>
    if (!t || typeof t.tema !== 'string' || typeof t.artista !== 'string') return null
    return { tema: t.tema, artista: t.artista }
  } catch {
    return null
  }
}

export function guardarTemaElegido(t: TemaElegido) {
  try {
    localStorage.setItem(CLAVE_TEMA, JSON.stringify(t))
  } catch {
    /* sin storage: el tema igual salió al servidor */
  }
}

export function leerConfirmacion(): Confirmacion | null {
  try {
    const crudo = localStorage.getItem(CLAVE_RSVP)
    if (!crudo) return null
    const c = JSON.parse(crudo) as Partial<Confirmacion>
    if (!c || typeof c.nombre !== 'string' || typeof c.apellido !== 'string') return null
    if (c.asistencia !== 'si' && c.asistencia !== 'no') return null
    return { nombre: c.nombre, apellido: c.apellido, asistencia: c.asistencia }
  } catch {
    return null
  }
}

export function guardarConfirmacion(c: Confirmacion) {
  try {
    localStorage.setItem(CLAVE_RSVP, JSON.stringify(c))
  } catch {
    /* sin storage: la confirmación igual salió al servidor */
  }
}
