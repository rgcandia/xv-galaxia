import './sonido.css'

/**
 * A1 · Botón de música de fondo (pedido del usuario, 2026-12-20).
 * Siempre visible, arriba a la derecha, sin caja de vidrio nueva: misma
 * píldora que "Universo"/`volver` para que se lea como parte del lugar.
 * `aria-pressed` dice el estado; el ícono cambia (ondas / tachado).
 */
export default function Sonido({
  sonando,
  onToggle,
}: {
  sonando: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className="sonido"
      aria-pressed={sonando}
      aria-label={sonando ? 'Música de fondo: encendida. Apagar' : 'Música de fondo: apagada. Prender'}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          d="M4 9.5h3.2L11.5 6v12L7.2 14.5H4z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {sonando ? (
          <>
            <path
              d="M14.6 9.2a4 4 0 0 1 0 5.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M17 6.9a7.2 7.2 0 0 1 0 10.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <path
            d="M15 9.6l4.6 4.8M19.6 9.6L15 14.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span>Música</span>
    </button>
  )
}
