# Plan · Ajustes pedidos (2026-12-20) · constelación + música de fondo

> **Estado:** ✅ **cerrado y publicado** (usuario: *"el de interestelar, me gustó. arranca"*; después *"ok hacé el push y anotá todo"*): ~~C1~~ ✅ → ~~C2~~ ✅ → ~~M1~~ ✅ → (**M2** queda opcional, sólo si en el celular real se escucha el salto del loop). Push `87f00f2`→`e6a76df` (4 commits, **1 deploy**), verificado en `galaxia.orangetech.com.ar` el 2026-12-20. Bitácora: [`bitacora.md`](bitacora.md).
> **Fecha:** 2026-12-20
> **Manda / lo reemplaza:** complementa [`plan-arreglos-2026-12-20.md`](plan-arreglos-2026-12-20.md) y [`plan-cambios-2026-12-20.md`](plan-cambios-2026-12-20.md) (toca los tramos `V2` y `A1`). Las decisiones nuevas se anotan en [`decisiones.md`](decisiones.md).

---

## 1. Lo que dijo el usuario

> "la constelacion, las estrellas, de indicar si vas a venir o no, cuando se sube al hacer click no se puede visualizar correctamente se va muy arriba. ¿eso se puede mejorar?"
>
> "la música de fondo no me gusta, ¿qué podríamos poner? No importa el copyright, es una música para una tarjeta de cumpleaños, no para lucrar con esto. Armame un plan."

---

## 2. Lo que encontré (medido con CDP, dev local en `:5199`)

### 2.1 La constelación aterriza demasiado arriba — ✅ confirmado

La sección **Tu estrella** repite el mismo "rincón" que usan los planetas: `top: -12vh; right: -12vw; width: min(58vw, 460px)`
(`universo.css` → `.universo .planeta-fondo`), y `medirRincon()` (`src/lib/rincon.ts`) dice lo mismo para el vuelo.
Ese rincón es **a propósito medio fuera de cuadro**: para un planeta redondo se lee como decoración, pero el asterismo
tiene las estrellas repartidas en todo el rectángulo y **le corta más de la mitad**.

| Pantalla | Rectángulo del asterismo (top → bottom) | Estrellas visibles |
|---|---|---|
| **390×844** | **−101 → 125 px** | **4 de 9** (5 quedan arriba del borde: −69, −51, −46, −33, −12) |
| **360×640** | −77 → 132 px | 5 de 9 |
| 1366×768 | −92 → 368 px | 8 de 9 |

Al tocar la constelación en el mapa, el vuelo termina en el centro de ese rincón (a 390×844: **y ≈ 12 px**, contra el borde
de arriba), y la sección la vuelve a dibujar en el mismo lugar. Eso es el "se va muy arriba y no se puede visualizar".

### 2.2 Bonus: el formulario con el teclado abierto — encontrado al revisar

`.universo` usa `min-height: 100dvh` + `justify-content: center` + `overflow-y: auto`. Como tiene `min-height` y no
`height`, **crece con el contenido** en vez de scrollear: a 390 px de ancho mide **440 px** y `scrollHeight == clientHeight`
(el `overflow-y: auto` nunca se activa). Con el teclado abierto (≈ 340 px visibles), *Sí, voy / No puedo* caen en
**y 373–406** → quedan tapados y no hay forma de scrollear (y `body` tiene `overflow: hidden`).
Si sólo se le pusiera `height: 100dvh`, el centrado `justify-content: center` cortaría el **tope** del contenido (el
clásico desborde negativo del flex) — por eso el arreglo hace las dos cosas.

---

## 3. Propuesta — tramos

### C1 · La constelación aterriza adentro — ✅ hecho (`D-96`) · 3 archivos

- **Qué:** que el rincón de `confirmar` sea suyo y quede **dentro de la pantalla**:
  `top: 3vh; right: 4vw; width: min(44vw, 320px)`. `medirRincon(vista)` devuelve ese rincón para `confirmar` y el de
  siempre para los planetas; la ida (`viajar`) y la vuelta (`useLayoutEffect`) le pasan su `vista`.
  Los otros cuerpos no se tocan.
- **Resultado:** a 390×844 el asterismo va de y 25 a 220 y **se ven las 9 estrellas**; no toca el texto (`.s` arranca en
  276). A 360×640: 13 → 172, `.s` arranca en 174. En desktop (1366×768): 320 px arriba a la derecha (left 991, 23 → 343)
  y el texto termina en x 943: no se pisan.
- **Archivos:** `src/lib/rincon.ts`, `src/components/Mapa.tsx`, `src/components/universo.css`.
- **Terminado cuando:** a 390×844, 360×640 y 1366×768 se ven las 9 estrellas; el vuelo aterriza ahí y la vuelta arranca
  de ahí; los planetas quedan igual que hoy.
- **Alternativa (descartada salvo que prefieras):** bajar el rincón de **todas** las secciones (`top: 3vh` en vez de
  `-12vh`). Cambia el look de Luna, Júpiter y Saturno (hoy "asomados" al borde). `D-96`.

### C2 · Formulario a prueba de teclado — ✅ hecho (`D-97`) · 3 archivos

- **Qué:**
  1. `.universo`: `height: 100dvh` (en vez de `min-height`) para que el `overflow-y: auto` **sirva**, y centrado seguro:
     `justify-content: flex-start` + `.s { margin: auto }` (con auto-márgenes, si sobra lugar centra y si falta, el tope
     es alcanzable).
  2. `visualViewport`: escuchar `resize` y escribir `--alto-vista` con la altura visible (la del teclado descontada);
     `.universo { height: var(--alto-vista, 100dvh) }`.
  3. Al enfocar un campo, `scrollIntoView({ block: 'center' })` (a los ~250 ms, cuando el teclado ya abrió) y
     `interactive-widget=resizes-content` en el `<meta viewport>` (Chrome Android).
- **Archivos:** `src/components/universo.css`, `src/components/Universo.tsx` (o `Confirmacion.tsx`), `index.html`.
- **Terminado cuando:** con 390×340 (teclado abierto) se llega a Nombre, Apellido, *Sí, voy* y *No puedo* scrolleando;
  el tope nunca queda cortado; al cerrar el teclado vuelve al centro; las otras secciones no cambian. `D-97`.

### M1 · Música de fondo nueva — ✅ hecho (`D-98`) · 1 archivo de asset, sin tocar código

- **Qué:** reemplazar `public/media/ambiente.m4a` (mismo nombre y ruta: `musica.ts` no cambia). Se descarga el tema
  elegido, se corta el tramo que mejor funcione como fondo y se deja un **loop de 40–60 s** con `ffmpeg`:
  AAC mono 48 kbps 44.1 kHz, **≤ 300 KB**, volumen parejo, fade de entrada/salida y **crossfade de 1,5–2 s en el punto
  de loop** (así no hace clic ni queda silencio), `-movflags +faststart`. El original queda en `material/raw/audio/`.
  Si tenés un tema puntual, pasás el nombre/link y lo adapto; si no, elegís una de las opciones de §4.
- **Archivos:** `public/media/ambiente.m4a` (+ `material/raw/audio/`), sin código.
- **Terminado cuando:** suena al salir del video con el fundido actual; da vuelta sin salto audible; pesa ≤ 300 KB;
  el botón Música y el "un solo medio a la vez" con los adelantos siguen igual. `D-98`.

### M2 (opcional, sólo si en el celular se escucha el salto del loop) · loop sin corte — 1 archivo

- **Qué:** pasar la reproducción a Web Audio: `fetch` + `decodeAudioData` + `AudioBufferSourceNode` con `loop = true`
  (mismo `GainNode` y mismo fundido), con el `<audio>` actual como fallback. El loop queda **muestra a muestra** (sin
  corte ni en iOS, y se va el priming de 23 ms del AAC).
- **Archivos:** `src/lib/musica.ts`.
- **Terminado cuando:** el loop no tiene ni un cuadro de silencio en iOS y Android; si `decodeAudioData` falla, suena
  como hoy. `D-99`.

---

## 4. Música: opciones para elegir

Si el copyright no es un problema, lo único que manda es **el peso (≤ 300 KB)** y que **se pueda cortar en un loop de
40–60 s**. Cuatro caminos:

| # | Vibra | Candidatos | Por qué |
|---|---|---|---|
| **A** | **Piano y cuerdas · clásico de 15** | *A Thousand Years* (Christina Perri, instrumental) · *Experience* (Ludovico Einaudi) · *River Flows in You* (Yiruma) · *Clair de Lune* (Debussy) · *Canon en D* (Pachelbel) | emotivos y elegantes; los clásicos son dominio público y suenan muy bien en altavoz de celular |
| **B** | **Cósmica / cinematográfica** | *Cornfield Chase* o *Main Theme* (Interstellar, Hans Zimmer) · *A Sky Full of Stars* (Coldplay, instrumental) · *Arrival of the Birds* (The Cinematic Orchestra) · *Time* (Inception, Zimmer) | es "Una noche en el cosmos" hecho música; encaja con la estética de toda la tarjeta |
| **C** | **Dreamy pop actual** | *Golden Hour* (JVKE, instrumental) · *Perfect* (Ed Sheeran, instrumental) · *Until I Found You* (Stephen Sanchez) · *Sparks* (Coldplay) | más juvenil y actual, cerca de lo que escucha una chica de 15 |
| **D** | **A medida (Suno / Udio)** | prompt tipo: *"instrumental dreamy, piano suave + cuerdas + pads celestiales, sin voz, loop de 60 s"* | única y hecha para la tarjeta; se itera hasta que te guste, sin nada de copyright |

**Recomendación:** probar primero **B** o **C**; si ninguna convence, **D** a medida. Un tema **ambient / pads / piano
suave** es además el que menos choca con los adelantos de 30 s de "La banda sonora" (un solo medio a la vez).

---

## 5. Orden y tamaño

| # | Tramo | Archivos | ~líneas | Commit |
|---|---|---|---|---|
| 1 | **C1** · la constelación aterriza adentro | 3 | 30 | 1 |
| 2 | **C2** · formulario a prueba de teclado | 3 | 35 | 1 |
| 3 | **M1** · nueva pista de fondo | 1 asset | — | 1 |
| 4 | **M2** · loop sin corte (si hace falta) | 1 | 30 | 1 |

Un tramo = un commit local en `main`, `npm run build` verde, una línea en la bitácora. **Publicado el 2026-12-20** en un solo push (`87f00f2`→`e6a76df`, 4 commits = 1 deploy).

---

## 6. Lo que necesito de vos

1. **OK para C1 + C2** (o sólo el que corresponda). Si lo que viste fue la constelación que "se va arriba" al tocar,
   es C1; si fue que al tocar el campo para escribir se corre todo, es C2 — con los dos arreglados, no queda ninguno.
2. **Música:** elegí A / B / C / D, o pasá el tema puntual (nombre o link).
3. Sigue pendiente aparte (no frena esto): hora, recepción, fecha y pin del lugar; fotos de Tiana.
