import { useEffect, useRef, useState } from 'react'
import { evento } from '../evento'
import './capsula.css'

/* C · La cápsula del tiempo (D-116): carrusel con scroll-snap nativo —sin
   librerías ni arrastre propio: el dedo hace lo de siempre— y una foto por
   pantalla. Nada de autoplay (batería). El índice sale del propio scroll, así
   que teclado, flechas y dedo comparten un solo camino. */
const { fotos } = evento.secciones.capsula
const TOTAL = fotos.length

export default function Capsula() {
  const [i, setI] = useState(0)
  const [agrandada, setAgrandada] = useState<number | null>(null)
  const pista = useRef<HTMLDivElement>(null)

  /* Arranca siempre en la primera foto. */
  useEffect(() => {
    pista.current?.scrollTo({ left: 0 })
  }, [])

  function ir(n: number) {
    const k = Math.max(0, Math.min(TOTAL - 1, n))
    const p = pista.current
    if (p) p.scrollTo({ left: k * p.clientWidth, behavior: 'smooth' })
    setI(k)
  }

  function alScrollear() {
    const p = pista.current
    if (!p || p.clientWidth === 0) return
    setI(Math.max(0, Math.min(TOTAL - 1, Math.round(p.scrollLeft / p.clientWidth))))
  }

  /* Cerrar el zoom con Escape, como cualquier diálogo. */
  useEffect(() => {
    if (agrandada === null) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAgrandada(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [agrandada])

  return (
    <div className="cap">
      <div
        className="cap-pista"
        ref={pista}
        onScroll={alScrollear}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') ir(i - 1)
          if (e.key === 'ArrowRight') ir(i + 1)
        }}
        tabIndex={0}
        role="group"
        aria-roledescription="carrusel"
        aria-label={`Fotos de Tiana, ${i + 1} de ${TOTAL}`}
      >
        {fotos.map((f, k) => (
          <figure className="cap-foto" key={f.src}>
            <button
              type="button"
              className="cap-abrir"
              onClick={() => setAgrandada(k)}
              aria-label={`Agrandar foto ${k + 1} de ${TOTAL}`}
            >
              <img src={f.src} alt={f.alt} loading="lazy" decoding="async" draggable={false} />
            </button>
            {f.pie && <figcaption className="cap-pie">{f.pie}</figcaption>}
          </figure>
        ))}
      </div>

      <div className="cap-ctrl">
        <button
          type="button"
          className="cap-flecha"
          onClick={() => ir(i - 1)}
          disabled={i === 0}
          aria-label="Foto anterior"
        >
          ‹
        </button>
        <span className="cap-contador" aria-live="polite">
          {i + 1} / {TOTAL}
        </span>
        <button
          type="button"
          className="cap-flecha"
          onClick={() => ir(i + 1)}
          disabled={i === TOTAL - 1}
          aria-label="Foto siguiente"
        >
          ›
        </button>
      </div>

      <div className="cap-puntos" aria-hidden="true">
        {fotos.map((f, k) => (
          <i key={f.src} className={k === i ? 'is-activo' : ''} />
        ))}
      </div>

      {agrandada !== null && (
        <div
          className="cap-zoom"
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${agrandada + 1} de ${TOTAL}`}
          onClick={() => setAgrandada(null)}
        >
          <img
            src={fotos[agrandada].src}
            alt={fotos[agrandada].alt}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="cap-cerrar"
            onClick={() => setAgrandada(null)}
            aria-label="Cerrar foto"
          >
            Volver
          </button>
        </div>
      )}
    </div>
  )
}
