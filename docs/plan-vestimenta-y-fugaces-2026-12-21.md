# Plan · Vestimenta (texto) + estrellas fugaces en las secciones — 2026-12-21

> **Estado: ✅ EJECUTADO V1 + U1 (2026-12-21, D-118 / D-119)** — texto A y fugaces en calma.

## V1 · Texto de vestimenta

Hoy (`evento.ts → orbita`, D-110): estilo **Elegante sport** · texto *“Yo voy de azul noche y plateado.
Elegí cualquier color, menos esos dos.”*

Pedido nuevo: que diga que **ese look lo reserva la cumpleañera**. El sitio habla en primera persona
(Tiana), así que propongo una de estas tres, todas de una línea:

| | Texto | Tono |
|---|---|---|
| **A (recomendada)** | “Yo voy de azul noche y plateado: ese look lo reservo yo, la cumpleañera. Elegí cualquier otro color.” | 1ª persona, coherente con el resto |
| B | “Yo voy de azul noche y plateado. Ese look lo reserva la cumpleañera: elegí cualquier otro color.” | 1ª + 3ª mezcladas |
| C | “Elegí cualquier color, menos azul noche y plateado: ese look lo reserva la cumpleañera.” | 3ª persona, se pierde el “yo voy” |

**Tramo V1** (1 commit): cambiar `orbita.texto` en `src/evento.ts`, anotar en `decisiones.md` (D-110 → D-118),
`npm run build`, mirar la sección *Vestimenta* a 390×844, commit. Sin tocar estilos.

## U1 · Decoración al entrar a los planetas: estrellas fugaces

**Qué hay hoy:** el mapa tiene `Fugaces` (lluvia de meteoros paralelos, uno cada 4–7 s + un satélite lento
cada 25–40 s, canvas propio). En las **secciones** solo está el `Starfield` fijo de fondo (estrellas que
titilan) + el planeta y la tarjeta. Nada se mueve.

**Mi opinión:** sí, y **reutilizando el componente que ya existe** (`src/components/Fugaces.tsx`), no uno
nuevo. Lo pondría **en calma**: una fugaz cada **7–11 s**, **sin satélite**, mismo ángulo (las fugaces de
una lluvia real son paralelas, D-22), mismo brillo irregular. Así la sección se siente viva sin competir
con la lectura.

Por qué esta opción:
- **0 KB nuevos de código** (Fugaces ya está en el bundle) y **0 dependencias**.
- **Batería:** un solo `requestAnimationFrame`, sólo mientras la sección está abierta; se apaga con la
  pestaña oculta y al volver al mapa (se desmonta). Nada de blur/filter.
- **Accesibilidad:** respeta `prefers-reduced-motion` (no se dibuja), `aria-hidden`, `pointer-events: none`,
  y va **detrás** del contenido (las tarjetas tienen fondo sólido → contraste intacto).
- **Coherencia:** la misma física en todo el sitio.

**Tramo U1** (1 commit): prop opcional `calma` en `Fugaces.tsx` (frecuencia 7–11 s y sin satélite),
`<Fugaces calma />` en `Universo.tsx` y su posición en `universo.css` (detrás de `.s`, encima del cielo).
Verificar con CDP: canvas presente en cada sección, 0 desborde, 0 errores de consola, sigue apagado con
movimiento reducido. `npm run build` verde.

**Alternativa** (si lo querés más vivo): usarlo **igual que en el mapa** (4–7 s + satélite). Se cambia una línea.

## Orden y preguntas

1. **V1** primero (30 segundos de cambio), **U1** después.
2. ¿Texto **A**? ¿Y las fugaces en **calma** (recomendado) o igual que en el mapa?
