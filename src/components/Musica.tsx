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
  const [cargandoPrevia, setCargandoPrevia] = useState<number | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [mia, setMia] = useState<TemaElegido | null>(() => leerTemaElegido())
  const [editando, setEditando] = useState(false)
  const [temasTotal, setTemasTotal] = useState<number | null>(null)
  /* D-92 · Un solo elemento de audio reutilizable para todos los adelantos
     (antes se creaba un `new Audio` por clic: quedaban elementos vivos y en
     iOS `pause()` a veces no alcanzaba). `sonandoPrevioRef` evita avisarle dos
     veces a `alPrevio` y sobrevive a los re-renders. */
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const sonandoPrevioRef = useRef(false)
  /* El id del adelanto que manda ahora (los manejadores viejos lo consultan). */
  const previaRef = useRef<number | null>(null)

  function elemento(): HTMLAudioElement {
    if (!audioRef.current) {
      const a = new Audio()
      a.preload = 'auto'
      a.volume = 0.85
      audioRef.current = a
    }
    return audioRef.current
  }

  /* Suelta el elemento de verdad: en iOS `pause()` no siempre alcanza si el
     elemento no se vacía. */
  function soltar(a: HTMLAudioElement) {
    a.onended = null
    a.onplaying = null
    a.onwaiting = null
    a.onerror = null
    try {
      a.pause()
    } catch {
      /* nada */
    }
    a.removeAttribute('src')
    try {
      a.load()
    } catch {
      /* nada */
    }
  }

  function avisaFondo(suena: boolean) {
    if (sonandoPrevioRef.current === suena) return
    sonandoPrevioRef.current = suena
    alPrevio?.(suena)
  }

  function callarPrevio() {
    const a = audioRef.current
    if (a) soltar(a)
    avisaFondo(false)
  }

  function detenerPrevia() {
    previaRef.current = null
    callarPrevio()
    setPrevia(null)
    setCargandoPrevia(null)
  }

  /* D-92 · Si se va de la sección o de la app con un adelanto sonando, se calla
     y vuelve la música de fondo. `visibilitychange` cubre cambiar de app o
     bloquear; `pagehide` cubre cerrar o recargar. */
  useEffect(() => {
    const alOcultar = () => {
      if (!document.hidden) return
      previaRef.current = null
      callarPrevio()
      setPrevia(null)
      setCargandoPrevia(null)
    }
    const alIrse = () => {
      previaRef.current = null
      callarPrevio()
    }
    document.addEventListener('visibilitychange', alOcultar)
    window.addEventListener('pagehide', alIrse)
    return () => {
      document.removeEventListener('visibilitychange', alOcultar)
      window.removeEventListener('pagehide', alIrse)
      callarPrevio()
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
    callarPrevio()
    setError('')
    const a = elemento()
    previaRef.current = t.id
    setPrevia(t.id)
    setCargandoPrevia(t.id)

    /* Los manejadores consultan `previaRef`: si el invitado ya eligió otro
       tema, los del anterior se ignoran y no pisan el estado del nuevo. */
    const esEl = () => previaRef.current === t.id
    a.onplaying = () => {
      if (!esEl()) return
      setCargandoPrevia(null)
      avisaFondo(true)
    }
    a.onwaiting = () => {
      if (esEl()) setCargandoPrevia(t.id)
    }
    a.onended = () => {
      if (!esEl()) return
      previaRef.current = null
      setPrevia(null)
      setCargandoPrevia(null)
      avisaFondo(false)
      soltar(a)
    }
    a.onerror = () => {
      if (!esEl()) return
      previaRef.current = null
      setPrevia(null)
      setCargandoPrevia(null)
      avisaFondo(false)
      setError('No se pudo escuchar el adelanto. Probá de nuevo.')
    }

    a.src = t.previa
    const p = a.play()
    if (p && typeof p.catch === 'function') {
      p.catch((e: unknown) => {
        // Cambiar de tema mientras carga aborta el play anterior: no es un error.
        if ((e as { name?: string })?.name === 'AbortError') return
        if (!esEl()) return
        previaRef.current = null
        setPrevia(null)
        setCargandoPrevia(null)
        avisaFondo(false)
        setError('No se pudo escuchar el adelanto. Probá de nuevo.')
      })
    }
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
                        className={`escuchar ${cargandoPrevia === t.id ? 'is-cargando' : ''}`}
                        onClick={() => escuchar(t)}
                        aria-label={
                          cargandoPrevia === t.id
                            ? `Cargando ${t.tema}`
                            : previa === t.id
                              ? `Parar ${t.tema}`
                              : `Escuchar 30 segundos de ${t.tema}`
                        }
                      >
                        {cargandoPrevia === t.id ? '…' : previa === t.id ? '■' : '▶'}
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
