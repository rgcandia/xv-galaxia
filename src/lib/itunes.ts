/**
 * B1 · Búsqueda de temas con la **iTunes Search API** (Apple).
 *
 * Por qué esta y no Spotify (§4 del plan, 2026-12-20):
 * - Gratis y sin registro ni clave (cero cuentas, cero costos).
 * - Responde con `Access-Control-Allow-Origin: *`: se llama desde la propia web.
 * - Devuelve `previewUrl`: 30 segundos de escucha dentro de la invitación.
 * Spotify queda descartado: exige token (servidor) y cuenta para escuchar.
 */
export type TemaItunes = {
  id: number
  tema: string
  artista: string
  disco: string
  previa: string
  url: string
}

type Crudo = {
  trackId?: number
  trackName?: string
  artistName?: string
  collectionName?: string
  previewUrl?: string
  trackViewUrl?: string
}

const BUSCAR = 'https://itunes.apple.com/search'

export async function buscarTemas(consulta: string, señal?: AbortSignal): Promise<TemaItunes[]> {
  // ⚠️ Sin `lang`: iTunes responde 400 si se le manda `lang=es_ar` (probado).
  const url = `${BUSCAR}?term=${encodeURIComponent(consulta)}&entity=song&limit=8&country=AR`
  const r = await fetch(url, { signal: señal })
  if (!r.ok) throw new Error(`itunes ${r.status}`)
  const datos = (await r.json()) as { results?: Crudo[] }
  const lista = Array.isArray(datos.results) ? datos.results : []
  return lista
    .filter((x) => typeof x.trackName === 'string' && typeof x.artistName === 'string')
    .map((x) => ({
      id: Number(x.trackId) || 0,
      tema: String(x.trackName),
      artista: String(x.artistName),
      disco: String(x.collectionName || ''),
      previa: String(x.previewUrl || ''),
      url: String(x.trackViewUrl || ''),
    }))
}
