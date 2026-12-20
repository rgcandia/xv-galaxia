/**
 * A1 · Música de fondo (pedido del usuario, 2026-12-20).
 *
 * Reglas que resuelve este módulo:
 * - iOS/Chrome no dejan sonar audio si el primer `play()` no sale de un gesto.
 *   `desbloquear()` se llama DENTRO del tap de "Iniciar viaje": hace
 *   `play()` + `pause()` en el acto, sin que se escuche nada, y deja el
 *   elemento habilitado para después.
 * - La música entra recién cuando el video terminó (`encender(2600)`), con
 *   fundido y en loop.
 * - Fade de verdad también en iOS: ahí `audio.volume` es de sólo lectura, así
 *   que el volumen se maneja con un `GainNode` (Web Audio). Sin AudioContext
 *   (navegador viejo) se cae a `audio.volume`, que sirve en Android/desktop.
 * - La preferencia se guarda en `localStorage`; por defecto encendida, salvo
 *   que el navegador pida ahorro de datos.
 */
/* M4 · nombre nuevo a propósito: `ambiente.m4a` y `ambiente2.m4a` quedan en la
   caché de los navegadores hasta 7 días (ver docs/entornos.md).
   Day One (Interstellar Theme), 159,4–192,4 s: el clímax del tema (D-100). */
const SRC = '/media/ambiente3.m4a'
const VOLUMEN = 0.5
const CLAVE = 'xv-galaxia:musica'

function ahorroDeDatos(): boolean {
  return !!(navigator as unknown as { connection?: { saveData?: boolean } }).connection
    ?.saveData
}

/** ¿Arranca encendida? Si el invitado ya eligió, manda su elección. */
export function quiereMusica(): boolean {
  try {
    const v = localStorage.getItem(CLAVE)
    if (v === 'off') return false
    if (v === 'on') return true
  } catch {
    /* modo privado: se usa el valor por defecto */
  }
  return !ahorroDeDatos()
}

export function recuerdaMusica(on: boolean) {
  try {
    localStorage.setItem(CLAVE, on ? 'on' : 'off')
  } catch {
    /* sin storage: la elección dura lo que dura la visita */
  }
}

export type Musica = ReturnType<typeof crearMusica>

export function crearMusica() {
  let audio: HTMLAudioElement | null = null
  let ctx: AudioContext | null = null
  let ganancia: GainNode | null = null
  let volumen = 0
  let fundido = 0

  function asegurar(): HTMLAudioElement {
    if (!audio) {
      const a = new Audio(SRC)
      a.loop = true
      a.preload = 'auto'
      a.volume = 1
      audio = a
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        if (Ctx) {
          ctx = new Ctx()
          const fuente = ctx.createMediaElementSource(a)
          ganancia = ctx.createGain()
          ganancia.gain.value = 0
          fuente.connect(ganancia).connect(ctx.destination)
        }
      } catch {
        ctx = null
        ganancia = null
      }
      // Sin GainNode el volumen lo maneja el elemento: arranca mudo.
      if (!ganancia) a.volume = 0
    }
    return audio
  }

  function aplicar(v: number) {
    volumen = v
    if (ganancia) ganancia.gain.value = v
    else if (audio) audio.volume = Math.max(0, Math.min(1, v))
  }

  /* D-90 · En iOS el contexto no queda en 'suspended' después de una
     interrupción (llamada, otra app, bloqueo): queda en 'interrupted'. Se pide
     resume() siempre que no esté corriendo; si ya corre, no hace nada. */
  function reanudarContexto() {
    if (!ctx || ctx.state === 'running') return
    const r = ctx.resume()
    if (r && typeof r.catch === 'function') r.catch(() => {})
  }

  /* D-90 · El fundido va con setInterval y no con requestAnimationFrame: con
     la pestaña oculta el rAF no corre y el fundido quedaba a mitad de camino
     (la música se quedaba con el volumen de ese instante para siempre). El
     intervalo se clampa a ~1 s en segundo plano, pero termina igual. */
  function fundir(hasta: number, ms: number, fin?: () => void) {
    const id = ++fundido
    const desde = volumen
    const t0 = performance.now()
    const paso = () => {
      if (id !== fundido) return
      const t = Math.min(1, (performance.now() - t0) / ms)
      aplicar(desde + (hasta - desde) * t)
      if (t < 1) return
      window.clearInterval(reloj)
      fin?.()
    }
    const reloj = window.setInterval(paso, 16)
    paso()
  }

  return {
    /** En el gesto de "Iniciar viaje": habilita el audio sin que suene
        (el volumen está en 0, así que lo que suena hasta el pause es silencio). */
    desbloquear() {
      const a = asegurar()
      reanudarContexto()
      aplicar(0)
      const p = a.play()
      if (p && typeof p.then === 'function') {
        p.then(() => a.pause()).catch(() => {})
      } else {
        a.pause()
      }
    },
    /** Arranca desde cero y sube hasta el volumen de fondo en `ms`. */
    encender(ms: number): Promise<void> {
      const a = asegurar()
      reanudarContexto()
      aplicar(0)
      const p = a.play()
      fundir(VOLUMEN, ms)
      if (p && typeof p.then === 'function') {
        return p.then(() => undefined)
      }
      return Promise.resolve()
    },
    /** Baja a cero y recién ahí pausa. */
    apagar(ms: number) {
      const a = audio
      if (!a) return
      fundir(0, ms, () => a.pause())
    },
    pausar() {
      audio?.pause()
    },
    reanudar() {
      const a = audio
      if (!a) return
      reanudarContexto()
      const p = a.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    },
    destruir() {
      audio?.pause()
    },
  }
}
