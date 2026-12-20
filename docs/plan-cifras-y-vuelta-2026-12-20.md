# Plan · Las cifras, sólo para el admin + la vuelta del planeta y la constelación · 2026-12-20

> **Estado:** ✅ **publicado** (2026-12-20, push `e6a76df`→`16796b4`, 1 deploy): `T1`+`N1` `c13a01e`, `N2` `39046b3` (API reiniciada), `V1` `6586a78` (V0 = análisis de código; falta medir en movimiento / Q4). En producción: `/api/cielo` → `{"estrellas":1,"temas":2}`.
> **Fecha:** 2026-12-20
> **Continúa a:** [`plan-musica-2026-12-20.md`](plan-musica-2026-12-20.md) (`T1` + `M3` **ya aprobados**: "ok, sisi" + OK para bajar las pistas).

---

## 1. Lo que dijo el usuario

> "que aparezca el número de canciones y de invitados… no me gusta eso, sólo lo tiene que ver el admin. Nadie más: que no figure el número en ninguno de los dos."
>
> "el planeta y las estrellas nuevas que pusiste, al volver se acomodan y hacen un movimiento raro. Verificalo."

---

## 2. Cifras visibles — verificado en el código (hay 4 lugares + la API)

| Dónde | Qué muestra hoy | Archivo |
|---|---|---|
| Botón de la constelación en el mapa | `Tu estrella · 3` (`astro-nombre`) | `src/components/Mapa.tsx:387` |
| Botón del cometa en el mapa | `La banda sonora · 5` (`astro-nombre`) | `src/components/Mapa.tsx:413` |
| Después de confirmar ("Tu estrella") | `3 estrellas encendidas` / `1 estrella encendida` | `src/components/Confirmacion.tsx:155` |
| Después de elegir un tema | `1 tema propuesto` / `5 temas propuestos` | `src/components/Musica.tsx:306-308` |
| **API pública** `GET /api/cielo` | `{ estrellas, temas }` con los **totales reales** | `servidor/servidor.mjs` (`getCielo`, `postRsvp`, `postMusica`) |

Lo que **sí** ve el admin (no se toca): `/admin?llave=…` con totales, listado y CSV (`servidor.mjs:423`).

Las **luces** (puntos encendidos del asterismo y chispas de la cola del cometa) no son números: son el dibujo de E2/V1 (tope 9 y 10) y se quedan como están — salvo que digas otra cosa (§5).

### Tramo N1 · Sin números en pantalla — 4 archivos, ~15 líneas

- `Mapa.tsx`: los dos `astro-nombre` quedan con el nombre a secas (`Tu estrella`, `La banda sonora`).
- `Confirmacion.tsx:155`: fuera el contador → queda el mensaje de siempre: **"Tu estrella ya está encendida."** (`evento.estrella.graciasSi`).
- `Musica.tsx`: fuera el bloque del contador (`temasTotal`) → queda la canción + artista + `gracias` (que `T1` ya cambia a *"la sumamos a la lista."*).
- Se limpia el estado que ya no se usa (`temasTotal`).
- **Terminado cuando:** ninguna vista, ni el texto accesible de los botones, muestra un número de invitados ni de canciones; las luces siguen igual.

### Tramo N2 · Que la API pública tampoco cuente — 2 archivos, ~8 líneas

Hoy `/api/cielo` y las respuestas de `POST /api/rsvp` / `POST /api/musica` devuelven los totales reales: cualquiera con la consola abierta los ve. Para que "sólo los vea el admin":

- `GET /api/cielo` y las respuestas de los POST devuelven el **tope** que dibuja las luces: `estrellas: min(total, 9)` y `temas: min(total, 10)` (nunca el número real).
- `src/lib/api.ts`: los tipos ya son `number`; no cambia el front.
- `/admin` sigue leyendo del JSON privado con la llave: **sin cambios**.
- **Terminado cuando:** `curl /api/cielo` con 12 estrellas y 15 temas devuelve `9` y `10`; `/admin` muestra 12 y 15; el mapa y las luces se ven igual.
- ⚠️ `servidor.mjs` corre en el server: hay que reiniciar `xv-galaxia-api` al terminar (igual que `FIX-5`).

---

## 3. La vuelta del planeta y la constelación — verificado en el código, falta medirlo en movimiento

**Qué pasa.** El mapa, al volver de una sección, re-monta y anima el cuerpo desde el rincón de la sección hasta su lugar (`useLayoutEffect`, `Mapa.tsx:180-232`). Ahí hay **tres desfases concretos**, todos de la constelación nueva y del planeta:

1. **Las estrellas nuevas cambian de tamaño de golpe.** En el mapa el asterismo mide `clamp(92px, 28vw, 118px)` (≈ 109 px a 390 de ancho; `mapa.css:427`), pero en el rincón de "Tu estrella" mide `min(44vw, 320px)` (≈ 172 px; `D-96`). La vuelta arranca el asterismo del mapa escalado `k0 = 172 / 109 ≈ 1,57` y lo baja a 1. Los **puntos** del asterismo son de `3px` fijos (no escalan con la caja): en la sección se ven de 3 px sobre 172, y en el primer cuadro de la vuelta pasan a `3 × 1,57 ≈ 4,7 px`; en el último vuelven a 3 px. Eso es "las estrellas se acomodan": **pop de tamaño al arrancar y al aterrizar** (las líneas no, porque tienen `vector-effect: non-scaling-stroke`).
2. **El rincón de la sección se mueve y la vuelta no lo sabe.** El `.planeta-fondo` tiene `animation: derivar 22s` (`universo.css:573`), que lo pasea **±8/10 px**; `medirRincon()` asume el rincón fijo. Al volver, el cuerpo arranca hasta ~10 px corrido respecto de donde estaba el planeta/asterismo en la sección → el primer cuadro "se acomoda".
3. **La geometría del rincón está duplicada.** `medirRincon('confirmar')` (`src/lib/rincon.ts`) y `.universo .planeta-fondo.constelacion` (`universo.css:567`) tienen los mismos números a mano; cualquier diferencia (barra de scroll, `--alto-vista` con el teclado/URL bar) es un salto entre el último cuadro de la sección y el primero del mapa. Además el planeta de las secciones (Luna/Júpiter/Saturno) conserva el rincón viejo (`top:-12vh; right:-12vw`, medio fuera de cuadro) y su vuelo hace lo mismo que antes (`S23`/`S24`), así que hay que confirmar si el "movimiento raro" es sólo la constelación o también el planeta.

### Tramo V0 · Medirlo antes de tocar (CDP, sin código) — 1 script en `/tmp`

- Recorrido a **390×844**, **360×640** y **1366×768**: mapa → cada una de las 3 secciones del cielo (Tu estrella, La banda sonora, Fotos) → volver (botón "Volver" y también "atrás" del navegador, si existe).
- Por cuadro (`requestAnimationFrame`), registrar: rect del `.cuerpo` en vuelo, rect del `.astro`, `transform` (matriz → escala), ancho en px de un `.punto` del asterismo, `translate` del `.planeta-fondo` de la sección antes de salir, y el `style` en línea del botón.
- Sacar: (a) distancia entre el último cuadro de la sección y el primero de la vuelta; (b) salto máximo entre cuadros consecutivos; (c) diferencia entre el punto de aterrizaje y el rect de casa; (d) tamaño del punto del asterismo en cada tramo.
- **Terminado cuando:** hay números de los 3 casos y se sabe cuál de los 3 desfases es "el movimiento raro" (o si son los tres).

### Tramo V1 · Arreglar lo que diga V0 — 2–3 archivos, ~25 líneas

- **Unificar el rincón** en una sola fuente: `medirRincon(vista)` devuelve también el rincón de la sección (o `universo.css` toma las medidas de una variable), y la vuelta arranca desde ahí.
- **Compensar el tamaño del asterismo**: que los puntos escalen con la caja (por ejemplo tamaño en `%` o transformar el SVG entero) o que la vuelta arranque con la escala del rincón bien calculada, para que el punto no cambie de tamaño entre sección y vuelta.
- **Descontar el `derivar`**: al salir de la sección, leer la posición real del `.planeta-fondo` (getBoundingClientRect) y pasar ese rincón a la vuelta; o que `derivar` termine suavemente antes de desmontar.
- **Terminado cuando:** con el script de V0, la distancia entre el último cuadro de la sección y el primero de la vuelta es ≤ 2 px, no hay saltos > 3 px entre cuadros y el punto del asterismo mide lo mismo en la sección y en el mapa.

---

## 4. Orden (todo local, sin push hasta OK)

| # | Tramo | Archivos | ~líneas |
|---|---|---|---|
| 1 | **T1** ✅ aprobado · el texto del DJ | `evento.ts`, `Musica.tsx` | 6 |
| 2 | **N1** · sin números en pantalla | `Mapa.tsx`, `Confirmacion.tsx`, `Musica.tsx` | 15 |
| 3 | **N2** · la API pública devuelve sólo topes | `servidor.mjs`, `lib/api.ts` | 8 |
| 4 | **V0** · medir la vuelta (CDP) | — (`/tmp`) | — |
| 5 | **V1** · arreglar la vuelta | `rincon.ts`, `mapa.css`, `universo.css`, `Mapa.tsx` | 25 |
| 6 | **M3** ✅ aprobado · música de Interstellar (órgano) | `public/media/ambiente2.m4a`, `musica.ts` | 1 |

`T1` + `N1` pueden ir en un solo commit (son el mismo paso de textos). `M3` es independiente y ya está autorizado.

---

## 5. Lo que necesito de vos

1. **Luces:** ¿se quedan las estrellas encendidas y las chispas del cometa (sin ningún número), o también querés que no se note la cantidad? *(Recomiendo que se queden: son el dibujo de E2/V1, no un contador.)*
2. **N2:** ¿ok con que la API pública devuelva sólo el tope (9/10) y los totales reales queden únicamente en `/admin`?
3. **V0/V1:** ¿arranco midiendo (V0) y después arreglo? (Es lo que recomiendo: primero los números, después el fix.)
