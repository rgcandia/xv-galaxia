import { useCallback, useEffect, useRef, useState } from 'react'
import Starfield from './components/Starfield'
import Mapa from './components/Mapa'
import Sonido from './components/Sonido'
import Universo, { type Vista } from './components/Universo'
import { evento } from './evento'
import { crearMusica, quiereMusica, recuerdaMusica, type Musica } from './lib/musica'
import './styles/portada.css'

/* C5 · Pesos reales de los assets críticos (bytes exactos del build). Cloudflare
   no manda Content-Length, así que el progreso se mide contra estos números. */
const PESOS_IMG: Array<[string, number]> = [
  ['/media/galaxia-mobile.avif', 53746],
  // R2 · pesos reales medidos el 2026-12-21 (antes 22 965 y 6 495: la barra
  // declaraba ~80 KB menos de los que descarga y llegaba al 100 % antes de tiempo)
  ['/media/luna.avif', 91838],
  ['/media/jupiter.avif', 16325],
  ['/media/poster.webp', 24134],
  ['/media/saturno.webp', 4486],
]

type Fase = 'idle' | 'warp' | 'flash' | 'revelado'

export default function App() {
  const [fase, setFase] = useState<Fase>('idle')
  const [vista, setVista] = useState<Vista>('mapa')
  /* S9 · La vuelta: al salir de una sección se recuerda de cuál, para que el
     mapa sepa qué cuerpo tiene que volar desde el rincón hasta su lugar. */
  const [volverDe, setVolverDe] = useState<Vista | null>(null)

  /* R3 · El «atrás» del navegador (Android, gesto de Safari) vuelve al mapa.
     El estado actual vive en un ref para que el listener, montado una sola vez,
     lea siempre la vista vigente. */
  const vistaRef = useRef<Vista>(vista)
  vistaRef.current = vista
  useEffect(() => {
    const alAtras = () => {
      const v = vistaRef.current
      if (v === 'mapa') return
      setVolverDe(v)
      setVista('mapa')
    }
    window.addEventListener('popstate', alAtras)
    return () => window.removeEventListener('popstate', alAtras)
  }, [])
  /* El aterrizaje blanco es para coser el flash del video con la escena: una
     sola vez. Sin esto, cada vuelta al mapa re-disparaba el destello. */
  const [yaEntro, setYaEntro] = useState(false)
  const [progreso, setProgreso] = useState(0)
  const [listo, setListo] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const terminado = useRef(false)
  const failsafe = useRef<number | null>(null)

  /* A1 · Música de fondo. El reproductor se crea en el primer gesto (no en el
     módulo: el AudioContext tiene que nacer dentro de un gesto del usuario);
     `sonando` es el estado visible del botón. */
  const musicaRef = useRef<Musica | null>(null)
  const [sonando, setSonando] = useState(false)
  /* D-90 · El estado también vive en un ref: `alPrevio` se pasa a `Universo`
     (y de ahí a `Musica`) y el `useEffect` de limpieza de `Musica` lo captura
     en el primer render. Con el `useState` solo, esa captura vieja tenía
     `sonando=true` y al salir de la sección reanudaba la música aunque la
     hubieras apagado. El ref siempre lee el valor de ahora. */
  const sonandoRef = useRef(false)

  function musica(): Musica {
    if (!musicaRef.current) musicaRef.current = crearMusica()
    return musicaRef.current
  }

  function cambiaSonando(v: boolean) {
    sonandoRef.current = v
    setSonando(v)
  }

  function alternarSonido() {
    const m = musica()
    if (sonandoRef.current) {
      recuerdaMusica(false)
      cambiaSonando(false)
      m.apagar(450)
    } else {
      recuerdaMusica(true)
      cambiaSonando(true)
      void m.encender(700)
    }
  }

  /* La música entra cuando el video termina (y el velo ya se lo tragó). */
  useEffect(() => {
    if (fase !== 'revelado' || !quiereMusica()) return
    musica()
      .encender(2600)
      .then(() => cambiaSonando(true))
      .catch(() => cambiaSonando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase])

  /* Estable a propósito (dependencias vacías): lee el estado por el ref. */
  const alPrevio = useCallback((activo: boolean) => {
    const m = musicaRef.current
    if (!m) return
    if (activo) m.pausar()
    else if (sonandoRef.current) m.reanudar()
  }, [])

  /* Si la pestaña se va a segundo plano, la música se calla y vuelve al volver. */
  useEffect(() => {
    const onVis = () => {
      const m = musicaRef.current
      if (!m) return
      if (document.hidden) m.pausar()
      else if (sonandoRef.current) m.reanudar()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const enViaje = fase === 'warp' || fase === 'flash'

  /* D-51 · Carga mínima visible. Con la red rápida el progreso llegaba a 100 %
     en 200 ms y las estrellas titilaban media vez. 1,3 s alcanza para que se
     vea el movimiento y no se siente una espera inventada. */
  const [minEspera, setMinEspera] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setMinEspera(true), 1300)
    return () => window.clearTimeout(t)
  }, [])

  const puedeEntrar = listo && minEspera

  // Diagnóstico temporal: `?debug` muestra si el navegador pide "movimiento
  // reducido" y cuántas animaciones CSS están vivas. Sin esto estamos
  // adivinando por qué no se ve movimiento en un equipo y sí en otro.
  const [dbg, setDbg] = useState('')

  useEffect(() => {
    if (!window.location.search.includes('debug')) return
    const t = window.setTimeout(() => {
      const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const anims = document.getAnimations ? document.getAnimations().length : -2
      setDbg(`reduce=${reducido ? 'SI' : 'no'} · anim=${anims} · dpr=${window.devicePixelRatio} · ${window.innerWidth}px`)
    }, 1500)
    return () => window.clearTimeout(t)
  }, [])

  /* C5 · Carga con progreso real. El invitado se queda leyendo la portada un
     par de segundos: ese tiempo se usa para bajar los planetas y el video.
     Las imágenes valen 55 % de la barra; el video otro 45 %, y se considera
     completo con 40 % en buffer (la animación dura 7,5 s: se reproduce mientras
     sigue bajando). Si el navegador pide ahorro de datos, el video no se toca. */
  useEffect(() => {
    let vivo = true
    let bytesImg = 0
    let mejorRatio = 0

    const ahorro = (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
    const pesoVideo = ahorro ? 0 : 45
    const totalImg = PESOS_IMG.reduce((acc, [, peso]) => acc + peso, 0)

    const pintar = () => {
      if (!vivo) return
      const avanceImg = bytesImg / totalImg
      const avanceVideo = Math.min(1, mejorRatio / 0.4)
      setProgreso(Math.min(100, avanceImg * (100 - pesoVideo) + avanceVideo * pesoVideo))
    }

    const imgs = PESOS_IMG.map(([src, peso]) => {
      const img = new Image()
      // onerror también suma: si un asset falla, el invitado no queda trabado
      img.onload = img.onerror = () => {
        bytesImg += peso
        pintar()
      }
      img.src = src
      // decode() fuerza el decodificado antes de que la capa se pinte: sin esto
      // el cuerpo puede aparecer un instante después de entrar a la escena.
      img.decode?.().catch(() => {})
      return img
    })

    const v = videoRef.current
    const onProgress = () => {
      if (!v || !v.duration || !v.buffered.length) return
      const ratio = v.buffered.end(v.buffered.length - 1) / v.duration
      if (ratio > mejorRatio) {
        mejorRatio = ratio
        pintar()
      }
    }

    if (v && !ahorro) {
      v.addEventListener('progress', onProgress)
      v.preload = 'auto'
      v.load()
    } else if (ahorro) {
      mejorRatio = 1
      pintar()
    }

    // Nunca trabar la entrada: a los 8 s se libera igual.
    const rescate = window.setTimeout(() => {
      if (!vivo) return
      setProgreso(100)
      setListo(true)
    }, 8000)

    return () => {
      vivo = false
      window.clearTimeout(rescate)
      v?.removeEventListener('progress', onProgress)
      imgs.forEach((i) => {
        i.onload = null
        i.onerror = null
      })
    }
  }, [])

  useEffect(() => {
    if (progreso >= 99.5) setListo(true)
  }, [progreso])

  /** Cierra la inmersión: zoom final -> oscuridad -> universo. Idempotente.
   *
   *  S26 · Se lo traga la oscuridad (en `S25` se quemaba en blanco y era un
   *  golpe de luz que no tenía fuente: el video es espacio profundo, y después
   *  el mapa volvía a ser oscuro — la escena parecía arrancar dos veces).
   *  S28 · Y se lo traga DEJANDO EL NÚCLEO: el velo tiene un agujero
   *  transparente en el punto de luz de la galaxia (medido: 47 % × 48 %), así
   *  que la oscuridad se come todo menos ese punto, que sigue encendido. Al
   *  cambiar de commit el agujero se mantiene (`aterrizaje` usa la misma
   *  receta), el mapa se monta detrás y el velo se disuelve: la luz no se
   *  apaga y vuelve a prender, sigue la misma. Es un fundido que se lee como
   *  "llegué", no como "corte".
   *  El video NO se pausa nunca: corre sus últimos 130 ms solo. */
  const DUR_TRAGAR = 820

  function entrar() {
    if (terminado.current) return
    terminado.current = true
    if (failsafe.current) window.clearTimeout(failsafe.current)
    setFase('flash')
    window.setTimeout(() => setFase('revelado'), DUR_TRAGAR)
  }

  /* D-90 · Saltar también es un gesto válido: si el invitado se saltea el
     video, el audio tiene que quedar desbloqueado igual (si no, en iOS la
     música no arranca nunca). */
  function saltar() {
    musica().desbloquear()
    entrar()
  }

  function iniciar() {
    if (enViaje) return

    // Ya lo saltó en esta sesión: entra directo al universo, sin repetir el viaje.

    terminado.current = false

    // A1 · Mismo gesto, mismo desbloqueo: el audio de la música queda
    // habilitado acá (sin sonar todavía).
    musica().desbloquear()

    const v = videoRef.current
    if (!v) return

    // IMPORTANTE: el <video> está siempre montado (oculto), así el play()
    // ocurre DENTRO del gesto del usuario -> iOS permite el audio.
    try {
      v.currentTime = 0
    } catch {
      /* si todavía no hay metadata, el play() de abajo lo resuelve */
    }
    setFase('warp')

    v.muted = false
    v.volume = 1

    const p = v.play()
    if (p && typeof p.catch === 'function') {
      /* Antes, si el navegador bloqueaba el audio, saltábamos el video entero
         (1,1 s y al universo): en desktop se veía "un zoom roto que desaparece
         sin música". El audio es lo que el navegador bloquea, no el video:
         se reintenta MUDO y el viaje igual se ve. Sólo si también falla se
         saltea. */
      p.catch(() => {
        v.muted = true
        const p2 = v.play()
        if (p2 && typeof p2.catch === 'function') {
          p2.catch(() => window.setTimeout(entrar, 900))
        }
      })
    }

    // Red de seguridad: si el video no avanza (buffer lento, códec raro),
    // no dejamos al invitado mirando un cartel negro.
    if (failsafe.current) window.clearTimeout(failsafe.current)
    failsafe.current = window.setTimeout(
      entrar,
      (evento.corteVideoSegundos + 6) * 1000,
    )
  }

  // Sin scroll vertical en ninguna etapa: cada pantalla es 100dvh (plan, Etapa 3).
  useEffect(() => {
    document.body.style.overflow = 'hidden'
  }, [])

  useEffect(() => () => {
    if (failsafe.current) window.clearTimeout(failsafe.current)
    musicaRef.current?.destruir()
  }, [])

  return (
    <>
    {fase !== 'revelado' && (
    <main className="stage">
      <picture className="bg">
        <source
          media="(min-width: 900px)"
          type="image/avif"
          srcSet="/media/galaxia-desktop.avif"
        />
        <source media="(min-width: 900px)" srcSet="/media/galaxia-desktop.webp" />
        <source type="image/avif" srcSet="/media/galaxia-mobile.avif" />
        <img src="/media/galaxia-mobile.webp" alt="" aria-hidden="true" fetchPriority="high" />
      </picture>

      <Starfield />

      <div className="vignette" aria-hidden="true" />

      <header className="top">
        <p className="eyebrow">{evento.eyebrow}</p>
        <h1 className="mis">{evento.titulo}</h1>
        <h2 className="nombre">{evento.nombre}</h2>
      </header>

      <footer className="bottom">
        {!puedeEntrar && (
          <div
            className="cta-carga"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progreso)}
            aria-label="Preparando el viaje"
          >
            <span className="cta-carga-texto">{evento.cargando}</span>
            {/* D-58 · Sólo las estrellas: se fue la barra. Sin barra no hay
                medición visible, así que las estrellas ya no marcan el
                progreso real (eso lo hace el `role="progressbar"` de arriba,
                para lectores de pantalla): hacen una ola continua, que es lo
                que comunica "seguí esperando". */}
            <span className="cta-carga-estrellas" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} className="estrella" />
              ))}
            </span>
          </div>
        )}

        {puedeEntrar && (
        <button className="cta" onClick={iniciar} aria-label={evento.cta}>
          <span>{evento.cta}</span>
          {/* S30 · Chevron hacia abajo: la señal de "se toca" que la línea sola
              no daba. Sigue sin caja: la píldora de vidrio se fue en V1. */}
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M6 9.5l6 6 6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        )}

      </footer>

      {/* Etapa 2 · Inmersión. Siempre montado, oculto: el play() sale del gesto. */}
      <div className={`warp ${enViaje ? 'is-on' : ''} ${fase === 'flash' ? 'is-flash' : ''}`}>
        <video
          ref={videoRef}
          className="warp-video"
          src="/media/warp.mp4"
          poster="/media/poster.webp"
          playsInline
          preload="none"
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime >= evento.corteVideoSegundos) entrar()
          }}
          onEnded={entrar}
          onError={entrar}
        />
        <button className="skip" onClick={saltar} type="button" tabIndex={enViaje ? 0 : -1}>
          Saltar
        </button>
      </div>
    </main>
    )}

    {/* S26 · La oscuridad que se lo traga, mientras el video hace su último
        zoom. Vive FUERA de `<main>` a propósito: la portada (y con ella el
        `<video>`) se desmonta al revelar, y este velo tiene que llegar al
        cambio de commit ya opaco —salvo su agujero— para que el traspaso al
        `.aterrizaje` sea idéntico y no se vea un salto. */}
    {fase === 'flash' && <div className="tragar" aria-hidden="true" />}

    {/* P2 · El aterrizaje: el blanco del flash se disuelve sobre el universo,
        así el paso del video a la escena no corta en seco. */}
    {fase === 'revelado' && vista === 'mapa' && !yaEntro && (
      <div className="aterrizaje" aria-hidden="true" />
    )}

    {/* Etapa 3 · aparece recién cuando termina la inmersión. */}
    {fase === 'revelado' &&
      (vista === 'mapa' ? (
        <Mapa
          onIr={(v) => {
            setYaEntro(true)
            setVista(v)
            /* R3 · cada sección deja una entrada en el historial para que
               «atrás» del navegador vuelva al mapa en vez de sacarte del sitio */
            try {
              history.pushState({ vista: v }, '')
            } catch {
              /* navegador sin history API: el botón de la app sigue andando */
            }
          }}
          volverDe={volverDe}
        />
      ) : (
        <Universo
          vista={vista}
          onVolver={() => {
            /* R3 · si la entrada actual es la sección, se deshace con back():
               el botón de la app y «atrás» del navegador hacen lo mismo y el
               historial no crece */
            if (history.state && (history.state as { vista?: string }).vista) {
              try {
                history.back()
                return
              } catch {
                /* sin history: sigue el camino directo */
              }
            }
            setVolverDe(vista)
            setVista('mapa')
          }}
          /* B1 · Mientras suena un adelanto de 30 s, la música de fondo se
             calla; al terminar, vuelve si estaba encendida. */
          alPrevio={alPrevio}
        />
      ))}

    {/* A1 · Botón de música: aparece con el universo (nunca durante el video). */}
    {fase === 'revelado' && <Sonido sonando={sonando} onToggle={alternarSonido} />}
      {dbg && (
        <div
          style={{
            position: 'fixed',
            left: 8,
            bottom: 8,
            zIndex: 9999,
            font: '11px ui-monospace, monospace',
            color: '#ffd479',
            background: 'rgba(0,0,0,.75)',
            padding: '4px 8px',
            borderRadius: 4,
          }}
        >
          {dbg}
        </div>
      )}
    </>
  )
}
