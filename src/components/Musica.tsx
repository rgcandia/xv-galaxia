import { useEffect, useRef, useState } from 'react'
import { evento } from '../evento'
import { enviarTema, guardarTemaElegido, leerTemaElegido, type TemaElegido } from '../lib/api'
import { buscarTemas, type TemaItunes } from '../lib/itunes'

/**
 * B1 · "La banda sonora": el invitado busca un tema y lo propone para el DJ.
 *
 * - Búsqueda mientras escribe (espera 650 ms y cancela lo anterior).
 * - Cada resultado se puede **escuchar 30 s** (preview de iTunes): mientras
 *   suena, la música de fondo se calla (`alPrevio`), porque un solo medio
 *   suena a la vez.
 * - "Elegir" lo manda a nuestro servidor (`POST /api/musica`); el sitio nunca
 *   muestra la lista ni los nombres, sólo el total.
 */
export default function Musica({
  alPrevio,
}: {
  alPrevio?: (sonandoPrevio: boolean) => void
}) {
  const sec = evento.secciones.musica
  const [consulta, setConsulta] = useState('')
  const [resultados, setResultados] = useState<TemaItunes[] | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState('')
  const [previa, setPrevia] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [mia, setMia] = useState<TemaElegido | null>(() => leerTemaElegido())
  const [editando, setEditando] = useState(false)
  const [temasTotal, setTemasTotal] = useState<number | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  function detenerPrevia() {
    const a = audioRef.current
    if (a) {
      a.onended = null
      a.pause()
      audioRef.current = null
      alPrevio?.(false)
    }
    setPrevia(null)
  }

  /* Si se va de la sección con un preview sonando, se calla y vuelve el fondo. */
  useEffect(() => {
    return () => {
      const a = audioRef.current
      if (a) {
        a.onended = null
        a.pause()
        audioRef.current = null
      }
      alPrevio?.(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const q = consulta.trim()
    if (q.length < 3) {
      setResultados(null)
      setBuscando(false)
      setError('')
      return
    }
    setBuscando(true)
    setError('')
    const ctrl = new AbortController()
    const reloj = window.setTimeout(() => {
      buscarTemas(q, ctrl.signal)
        .then((lista) => {
          setResultados(lista)
          setBuscando(false)
        })
        .catch((e: unknown) => {
          if ((e as { name?: string })?.name === 'AbortError') return
          setError('No se pudo buscar. Revisá la conexión y probá de nuevo.')
          setBuscando(false)
        })
    }, 650)
    return () => {
      window.clearTimeout(reloj)
      ctrl.abort()
    }
  }, [consulta])

  function escuchar(t: TemaItunes) {
    if (!t.previa) return
    if (previa === t.id) {
      detenerPrevia()
      return
    }
    detenerPrevia()
    const a = new Audio(t.previa)
    a.preload = 'auto'
    a.volume = 0.85
    a.onended = () => {
      audioRef.current = null
      setPrevia(null)
      alPrevio?.(false)
    }
    audioRef.current = a
    setPrevia(t.id)
    alPrevio?.(true)
    a.play().catch(() => {
      audioRef.current = null
      setPrevia(null)
      alPrevio?.(false)
      setError('No se pudo escuchar el adelanto.')
    })
  }

  async function elegir(t: TemaItunes) {
    detenerPrevia()
    setEnviando(true)
    setError('')
    try {
      const r = await enviarTema({ tema: t.tema, artista: t.artista, url: t.url })
      const elegido: TemaElegido = { tema: t.tema, artista: t.artista }
      guardarTemaElegido(elegido)
      setMia(elegido)
      setEditando(false)
      setTemasTotal(r.temas)
    } catch {
      setError('No se pudo guardar tu tema. Probá de nuevo en un rato.')
    } finally {
      setEnviando(false)
    }
  }

  function cambiar() {
    setError('')
    setEditando(true)
  }

  const mostrandoBuscador = !mia || editando

  return (
    <div className="musica">
      {mostrandoBuscador ? (
        <>
          <p className="dato-chico">{sec.texto}</p>

          <label className="campo canciones">
            <span>Tema o artista</span>
            <input
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Ej.: Coldplay"
              autoComplete="off"
              autoCapitalize="none"
              maxLength={60}
              inputMode="search"
            />
          </label>

          {buscando && <p className="dato-chico buscando">Buscando…</p>}

          {!buscando && resultados && resultados.length === 0 && (
            <p className="dato-chico">No encontramos ese tema. Probá con artista y canción.</p>
          )}

          {resultados && resultados.length > 0 && (
            <ul className="temas">
              {resultados.map((t) => (
                <li key={t.id} className="tema">
                  <div className="tema-datos">
                    <p className="tema-nombre">{t.tema}</p>
                    <p className="tema-artista">
                      {t.artista}
                      {t.disco ? ` · ${t.disco}` : ''}
                    </p>
                  </div>
                  <div className="tema-acciones">
                    {t.previa && (
                      <button
                        type="button"
                        className="escuchar"
                        onClick={() => escuchar(t)}
                        aria-label={previa === t.id ? `Parar ${t.tema}` : `Escuchar 30 segundos de ${t.tema}`}
                      >
                        {previa === t.id ? '■' : '▶'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="elegir"
                      onClick={() => elegir(t)}
                      disabled={enviando}
                    >
                      Elegir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && (
            <p className="dato-chico error" role="alert">
              {error}
            </p>
          )}
        </>
      ) : (
        <div className="musica-eco" aria-live="polite">
          <p className="vestimenta">{mia!.tema}</p>
          <p className="dato-chico">
            {mia!.artista} — {sec.gracias}
          </p>
          {temasTotal !== null && (
            <p className="dato-chico">
              {temasTotal === 1 ? '1 tema propuesto' : `${temasTotal} temas propuestos`}
            </p>
          )}
          <button type="button" className="cambiar" onClick={cambiar}>
            Cambiar tema
          </button>
        </div>
      )}
    </div>
  )
}
