/**
 * D-64 · El rincón donde aterriza el planeta elegido, en píxeles.
 *
 * Lo usan los DOS extremos del vuelo: `Mapa` para saber a dónde va el cuerpo y
 * `Universo` para saber dónde se dibuja el planeta de fondo. Antes cada uno
 * tenía su propia idea del tamaño final ("que cubra la pantalla", medido a ojo)
 * y el empalme se veía como un salto: es el bug que el usuario describió como
 * "aparece como un scroll".
 *
 * 🔒 Si cambia acá, cambia también `.universo .planeta-fondo` en `universo.css`.
 * Los números son los mismos a propósito: CSS manda para el tamaño en pantalla
 * (así responde al girar el teléfono sin JS) y esta función los replica para
 * que el vuelo sepa cuánto mide el destino antes de que exista.
 */
export type Rincon = { left: number; top: number; tam: number }

/* D-96 · "Tu estrella" (la constelación) tiene rincón PROPIO y adentro de la
   pantalla. El rincón de los planetas está a propósito medio fuera de cuadro
   (top: -12vh) y a un disco redondo no le hace mella; al asterismo, que reparte
   las estrellas por todo el rectángulo, le cortaba 5 de 9 arriba del borde.
   🔒 Si cambia acá, cambia también `.universo .planeta-fondo.constelacion`. */
export function medirRincon(vista?: string): Rincon {
  const ancho = window.innerWidth
  const alto = window.innerHeight
  if (vista === 'confirmar') {
    const tam = Math.min(ancho * 0.44, 320) // width: min(44vw, 320px)
    return {
      left: ancho * 0.96 - tam, // right: 4vw
      top: alto * 0.03, // top: 3vh
      tam,
    }
  }
  const tam = Math.min(ancho * 0.58, 460) // width: min(58vw, 460px)
  return {
    left: ancho * 1.12 - tam, // right: -12vw
    top: -alto * 0.12, // top: -12vh
    tam,
  }
}

/* V1 · El rincón de la sección respira con `derivar` (±8/10 px) y el CSS puede
   variar con la barra de scroll o `--alto-vista`. Antes de irse, `Universo`
   guarda dónde estaba DE VERDAD el planeta/asterismo en el rincón; la vuelta
   arranca de ahí (un solo cuadro de diferencia con el último de la sección) y
   el rincón teórico queda de respaldo. Se consume una sola vez. */
let salida: { vista: string; rincon: Rincon } | null = null

export function recordarSalida(vista: string): void {
  const el = document.querySelector<HTMLElement>('.universo .planeta-fondo')
  if (!el) return
  const r = el.getBoundingClientRect()
  if (!r.width) return
  salida = { vista, rincon: { left: r.left, top: r.top, tam: r.width } }
}

export function medirRinconDeSalida(vista: string): Rincon {
  const real = salida && salida.vista === vista ? salida.rincon : null
  salida = null
  return real ? { ...real } : medirRincon(vista)
}
