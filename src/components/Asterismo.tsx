/**
 * V2 (D-94) · La constelación, sin "círculo negro".
 *
 * Antes `.constelacion .astro` era un disco (`border-radius: 50%`, fondo
 * oscuro, halo): en pantalla se leía como un círculo negro con puntitos.
 * Ahora es un **asterismo abierto en el cielo**: nueve estrellas unidas por
 * líneas finísimas, sin fondo ni contorno. Cada confirmación enciende la
 * siguiente estrella (`encendidas`); las que faltan quedan tenues, como el
 * trazo que todavía no se llenó.
 *
 * Las posiciones son fijas (no aleatorias): la misma constelación siempre, en
 * el mapa y en la sección. El vuelo (`medirRincon`) no cambia: el asterismo
 * ocupa el mismo rectángulo que ocupaba el disco.
 */
export const ASTERISMO: [number, number][] = [
  [10, 74],
  [27, 55],
  [45, 64],
  [59, 40],
  [76, 50],
  [88, 23],
  [69, 15],
  [49, 25],
  [31, 31],
]

export default function Asterismo({
  encendidas = 0,
  className = '',
}: {
  encendidas?: number
  className?: string
}) {
  const puntos = ASTERISMO.map(([x, y]) => `${x},${y}`).join(' ')
  return (
    <span className={`asterismo ${className}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline points={puntos} />
      </svg>
      {ASTERISMO.map(([x, y], i) => (
        <i
          key={i}
          className={`punto${i < encendidas ? ' is-on' : ''}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            animationDelay: `${(i % 7) * 0.45}s`,
          }}
        />
      ))}
    </span>
  )
}
