import { useEffect, useRef, useState } from 'react'
import { recordarSalida } from '../lib/rincon'
import { evento } from '../evento'
import Confirmacion from './Confirmacion'
import Musica from './Musica'
import Capsula from './Capsula'
import Asterismo, { ASTERISMO } from './Asterismo'
import Fugaces from './Fugaces'
import './universo.css'

export type Vista = 'mapa' | 'cuando' | 'vestimenta' | 'regalos' | 'confirmar' | 'musica' | 'capsula'

/* S8-b · El cuerpo que vuela y el cuerpo que queda de fondo son EL MISMO:
   mismo `.astro`, mismas capas, mismo terminador. Si el del rincón fuera una
   foto en un cuadrado con `border-radius: 50%`, el empalme mostraría dos
   objetos distintos — y además Saturno perdería el anillo, porque un anillo
   elíptico no entra en un círculo recortado. */
const CUERPO: Record<Vista, string> = {
  mapa: 'luna',
  cuando: 'luna',
  vestimenta: 'jupiter',
  regalos: 'saturno',
  confirmar: 'constelacion',
  musica: 'cometa',
  capsula: 'memoria', // C4 · antes 'cometa': el planeta cambiaba de dorado a blanco al entrar
}

function Titulo({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <>
      <p className="s-eyebrow">{eyebrow}</p>
      <h2 className="s-titulo" tabIndex={-1}>
        {children}
      </h2>
    </>
  )
}

/**
 * Etapa 3 · Una sección por pantalla (sin scroll vertical).
 * Se entra desde el mapa de planetas y se vuelve con el botón de arriba.
 */
export default function Universo({
  vista,
  onVolver,
  alPrevio,
}: {
  vista: Vista
  onVolver: () => void
  alPrevio?: (sonandoPrevio: boolean) => void
}) {
  const [copiado, setCopiado] = useState<'ok' | 'error' | null>(null)
  const [saliendo, setSaliendo] = useState(false)
  const saliendoRef = useRef(false)

  /* D-97 · El alto REALMENTE visible, con el teclado descontado. En iOS el
     teclado no encoge el layout viewport, así que `100dvh` sigue midiendo la
     pantalla entera y lo que queda abajo del teclado no se ve; `visualViewport`
     sí sabe cuánto se ve. Se escribe como variable CSS y `.universo` la usa de
     alto: así el contenedor scrollea dentro de lo visible y el centrado de
     `.s` (margin: auto) sigue funcionando. Sin teclado se quita la variable y
     vuelve `100dvh` (no hay sorpresas en desktop). */
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const raiz = document.documentElement
    const actualizar = () => {
      if (vv.height < window.innerHeight - 1) {
        raiz.style.setProperty('--alto-vista', `${Math.round(vv.height)}px`)
      } else {
        raiz.style.removeProperty('--alto-vista')
      }
    }
    actualizar()
    vv.addEventListener('resize', actualizar)
    window.addEventListener('orientationchange', actualizar)
    return () => {
      vv.removeEventListener('resize', actualizar)
      window.removeEventListener('orientationchange', actualizar)
      raiz.style.removeProperty('--alto-vista')
    }
  }, [])

  /* R4-b · Al entrar a la sección el foco va al título: el lector de pantalla
     anuncia dónde estás y el teclado no queda en un botón que ya no existe. */
  useEffect(() => {
    const t = window.setTimeout(() => {
      document.querySelector<HTMLElement>('.universo .s-titulo')?.focus({ preventScroll: true })
    }, 60)
    return () => window.clearTimeout(t)
  }, [vista])

  /* S9 · La vuelta empieza acá: la sección se apaga (el texto primero, el cielo
     después) y el planeta del rincón queda solo sobre `#03040a`. Ese es
     exactamente el primer cuadro del mapa cuando vuelve, así que el cambio de
     pantalla no se ve: no hay corte, hay continuidad. El planeta, mientras
     tanto, no se mueve todavía — el viaje de regreso lo anima `Mapa` en cuanto
     monta (ahí es donde existe su lugar de destino). */
  function volver() {
    if (saliendoRef.current) return
    saliendoRef.current = true

    /* El mismo whoosh de la ida, disparado dentro del gesto (iOS no deja sonar
       audio nacido de un `setTimeout`). Si falla, la vuelta no depende del
       sonido. */
    try {
      const a = new Audio('/media/whoosh.m4a')
      a.volume = 0.45
      a.play().catch(() => {})
    } catch {
      /* sin audio */
    }

    recordarSalida(vista) // V1 · el rincón real (con `derivar`) para la vuelta
    setSaliendo(true)
    window.setTimeout(onVolver, 380)
  }

  const { nucleo, orbita, senal, estrella, musica, capsula } = evento.secciones

  /** R2 · Antes el fallo se tragaba en silencio: el botón quedaba en «Copiar alias»
      y el invitado no sabía si había copiado. Ahora avisa y señala el alias. */
  async function copiarAlias() {
    try {
      await navigator.clipboard.writeText(evento.regalos.alias)
      setCopiado('ok')
    } catch {
      setCopiado('error')
    }
    window.setTimeout(() => setCopiado(null), 2600)
  }

  return (
    <div className={`universo ${saliendo ? 'is-saliendo' : ''}`} key={vista}>
      <button className="volver" onClick={volver} type="button">
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path
            d="M19 12H6m0 0 5-5m-5 5 5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Volver al universo
      </button>

      {/* U1 · mismas fugaces del mapa, en calma: una cada 7–11 s y sin satélite */}
      <Fugaces calma />

      {/* S1 · El planeta elegido queda de fondo en su sección: cierra el viaje
          (llegaste a algún lado) y ata cada pantalla a su cuerpo.
          S8-b · Ya no es una foto en un cuadrado: es el mismo cuerpo del mapa,
          al 58 % del ancho, con sus capas y su anillo. El vuelo de `Mapa.tsx`
          termina justo sobre este rectángulo, así que el relevo no se ve. */}
      <div key={vista} className={`planeta-fondo ${CUERPO[vista]}`} aria-hidden="true">
        {/* V2 (D-94) · En "Tu estrella" el rincón es el mismo asterismo del
            mapa, sin disco: el vuelo aterriza en el mismo rectángulo. */}
        {/* `.superficie` no es adorno: Saturno NO tiene fondo propio en el
            `.astro` (la cara vive en esta capa para poder quedar entre las dos
            mitades del anillo, L7). Sin esta línea, el rincón mostraba el
            anillo y el agujero del anillo: Saturno llegaba y desaparecía.
            En Luna y Júpiter la clase existe pero no está estilada: no hace nada. */}
        {vista === 'confirmar' ? (
          <Asterismo encendidas={ASTERISMO.length} />
        ) : (
          <span className="astro"><span className="superficie" /></span>
        )}
      </div>

      <div className="s">
        {vista === 'cuando' && (
          <>
            <Titulo eyebrow={nucleo.eyebrow}>{nucleo.titulo}</Titulo>

            <div className="card">
              <p className="dato-grande">{evento.fechaTexto}</p>
              <p className="dato-medio">{evento.anio}</p>
              <div className="linea" />
              <p className="dato-medio">{nucleo.hora}</p>
              <p className="dato-chico">{nucleo.recepcion}</p>
              <p className="dato-chico">{nucleo.entrada}</p>
            </div>

            <div className="card">
              <p className="dato-grande">{nucleo.lugar}</p>
              <p className="dato-chico">{nucleo.direccion}</p>
              <a className="mapa-link" href={nucleo.maps} target="_blank" rel="noreferrer noopener">
                Cómo llegar
                <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                  <path
                    d="M7 17 17 7M9 7h8v8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </>
        )}

        {vista === 'vestimenta' && (
          <>
            <Titulo eyebrow={orbita.eyebrow}>{orbita.titulo}</Titulo>

            <div className="card">
              <p className="vestimenta">{orbita.estilo}</p>
              <p className="dato-chico">{orbita.texto}</p>
            </div>
          </>
        )}

        {vista === 'musica' && (
          <>
            <Titulo eyebrow={musica.eyebrow}>{musica.titulo}</Titulo>
            <Musica alPrevio={alPrevio} />
          </>
        )}

        {vista === 'confirmar' && (
          <>
            <Titulo eyebrow={estrella.eyebrow}>{estrella.titulo}</Titulo>
            <Confirmacion />
          </>
        )}

        {vista === 'capsula' && (
          <>
            <Titulo eyebrow={capsula.eyebrow}>{capsula.titulo}</Titulo>
            <Capsula />
          </>
        )}
        {vista === 'regalos' && (
          <>
            <Titulo eyebrow={senal.eyebrow}>{senal.titulo}</Titulo>

            <div className="card">
              <p className="dato-chico">{senal.texto}</p>
              <p className="rotulo">Alias</p>
              <p className="alias">{evento.regalos.alias}</p>
              <button className="copiar" onClick={copiarAlias} type="button">
                {copiado === 'ok' ? 'Copiado ✓' : copiado === 'error' ? 'Copialo a mano ↑' : 'Copiar alias'}
              </button>
              {/* D-109 · «Titular» como rótulo: antes decía «a nombre de Thian The GC»
                  suelto debajo del botón y no se leía como titular de la cuenta. */}
              <p className="rotulo">Titular</p>
              <p className="titular">{evento.regalos.titular}</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
