# Plan · La cápsula del tiempo (fotos de Tiana) — 2026-12-21

> **Estado:** ✅ **`C0`–`C3` hechos** (`1bafdd5`, `D-116`) · ✅ **`C4` parcial**: `og.jpg` nuevo con la foto grande (1200×630, 91,7 KB, recorte `crop=1600:840:0:80`). **Falta** de `C4`: años/pies por foto, portada mobile 1080×1920 y originales mejores si llegan.
> **Idea del usuario:** una "cápsula del tiempo" con un carrusel de fotos, usando el Drive compartido
> (11 fotos: una grande de 1600×1066 y diez más chicas, de 636 px a 1280 px).

## 0. Lo que hay en el Drive (medido con las miniaturas a 1600 px)

| # | Proporción | Tamaño real (miniatura) | Observación |
|---|---|---|---|
| 1 | 👑 apaisada | 1600×1066 | **La única en buena resolución.** Candidata a portada / `og.jpg` |
| 2 | vertical | 1280×1600 | buena |
| 3 | vertical | 1280×1600 | buena |
| 4 | vertical muy alto | 722×1600 | proporción de captura de celular — pedir original |
| 5 | vertical | 840×1120 | usable |
| 6 | vertical | 638×960 | usable en tamaño chico |
| 7 | cuadrada | 713×713 | usable en tamaño chico |
| 8 | cuadrada | 636×635 | **chica**: no aguanta pantalla completa en retina |
| 9 | apaisada | 960×720 | usable |
| 10 | apaisada | 960×720 | usable |
| 11 | apaisada ancha | 1080×606 | proporción de captura/video — pedir original |

**Conclusión:** sólo 3 fotos (1, 2, 3) tienen resolución para verse grandes; las demás sirven
**en tamaño "polaroid"** (hasta ~70 % del ancho en celular). El diseño tiene que asumirlo, no disimularlo.

## 1. La idea: qué opino

El carrusel está bien, pero **un carrusel de fotos suelto no cuenta una historia**: se pasan las 11 y
listo. Si va a llamarse *cápsula del tiempo*, conviene que tenga **un antes y un después**: que arranque
abriendo la cápsula y termine con Tiana de hoy, y que cada foto diga **qué año tenía** (o qué edad).
Con eso el invitado recorre "de dónde vino" antes de llegar a la fiesta. Es el complemento emocional de
*Tu estrella*: primero la conocés, después confirmás.

### Alternativas (para comparar)

| Opción | Qué es | Pro | Contra |
|---|---|---|---|
| **A · La cápsula (recomendada)** | Destino nuevo en el mapa; al entrar se "abre" la cápsula y aparece un carrusel horizontal con snap, una foto por pantalla, con el año y una línea corta. Cierra con la foto grande y una frase de Tiana + botón a *Tu estrella* | Es el pedido, se entiende al toque, reusa lo que ya hay (mapa, vuelos, `evento.ts`) | +1 cuerpo en el mapa (hay que reacomodar la composición) |
| **B · Línea de tiempo** | Scroll vertical año por año, de bebé a 2026 | Cuenta mejor la historia | Más texto, más scroll, se aleja del lenguaje "galaxia" |
| **C · Constelación de recuerdos** | Cada foto es una estrella; tocás y se abre | Muy lindo | El invitado no entiende dónde tocar; más código; peor lectura |
| **D · Álbum orbital** (estaba en `TASK.md`) | Fotos orbitando la Luna despacio | Vistoso | **Batería** y se ven chicas; descartado |

**Recomiendo A**, con las ideas de B en chiquito (cada foto con su año) y **sin animación continua**.

## 2. Cómo se vería (opción A)

1. **Mapa**: un sexto destino chico, *La memoria* (un cometa o un cinturón de asteroides), con el aro
   de "destino espiado". Los otros cinco no se tocan.
2. **Al entrar**: el título *Mi cápsula del tiempo* (Cormorant) y abajo el carrusel.
3. **Carrusel**: un dedo = una foto. CSS `scroll-snap` nativo (sin librerías, sin JS de arrastre).
   - Foto 1/11 montada al instante; las demás se cargan de a una cuando se abre la sección.
   - Abajo: puntitos + contador `3 / 11`, y flechas `‹ ›` de 44 px (se puede usar con teclado).
   - **Sin autoplay** (batería y respeto: el invitado decide).
   - Cada foto, su pie: `2009 · tenía 2` y una línea que escriba la mamá/Tiana (opcional).
   - Tap en la foto: la agranda hasta su tamaño real (máximo 100 % del ancho), con "volver".
4. **Cierre**: la foto grande (nº 1) a pantalla ancha con una frase de Tiana
   (*"De acá vengo. Te espero el 6 de febrero."*) y el botón **¿Venís? →**.
5. **`og.jpg`**: se rehace con la foto grande (cierra el pendiente R6).

## 3. Peso y batería (D-10)

El tope de 3 MB ya está en ~2,97 MB, así que **las fotos NO pueden cargarse al abrir la invitación**.
Regla nueva a aprobar (sería `D-116`):

- La cápsula se carga **sólo al entrar** a su sección (lazy).
- Objetivo: **≤ 60 KB por foto** y **≤ 600 KB la cápsula completa** (11 fotos AVIF, respaldo WebP).
- Tamaños de salida: la grande 1200×800; las verticales 700 px de ancho; las chicas **no se agrandan**.
- `loading="lazy"` + `decoding="async"`; nada de video ni animación continua.
- El tope de la página base (sin la cápsula) se mantiene en 3 MB.

## 4. Tramos (cada uno un commit)

| Tramo | Qué entra | Archivos | Terminado cuando |
|---|---|---|---|
| **C0 · Fotos** | Bajar los 11 originales, optimizar a AVIF+WebP en `public/media/capsula/` con nombres `01..11`; medir | `material/raw/fotos/` (fuera de git), `public/media/capsula/` | Peso total ≤ 600 KB; `file` confirma tamaños; sin `EXIF` (metadatos borrados) |
| **C1 · Datos** | `capsula` en `src/evento.ts`: nav, eyebrow, título, pie de cierre y lista de fotos `{src, alt, año, pie}` (datos de ejemplo hasta que manden los textos) | `src/evento.ts` | Cambiando sólo ese bloque se agrega/quita una foto |
| **C2 · Pantalla** | Sección *La memoria* con el carrusel (scroll-snap, contador, flechas de 44 px, teclado, `aria-live`), tap para agrandar, cierre + botón a *Tu estrella* | `src/components/Capsula.tsx`, `src/components/capsula.css`, `src/components/Universo.tsx` | Se recorre con un dedo y con teclado; sin desborde a 390×844; foco al título |
| **C3 · Mapa** | Sexto destino *La memoria* con su cuerpo e interacción (hover/activo, "destino espiado", `leerCielo`) | `src/components/Mapa.tsx`, `src/components/mapa.css`, `src/lib/rincon.ts` | Los 6 destinos siguen tocables ≥ 44 px y legibles a 390×844 y 360×640 |
| **C4 · Fotos reales + og** | Pie de foto y años definitivos; `og.jpg` nuevo con la foto grande; portada mobile 1080×1920 si da el material | `index.html`, `src/evento.ts`, `public/og.jpg` | Miniatura nueva en producción con `max-age=0`; build verde |

**Lo que NO entra:** música nueva, otra sección, videos, animaciones continuas, librerías de carrusel.

## 5. Lo que necesito de vos

1. **Los originales** (o el OK para bajarlos del Drive): las miniaturas que leí son suficientes para
   medir, no para el resultado final. Dos fotos parecen capturas de celular (#4 y #11) — si no hay
   original, hay que decidir si entran igual.
2. **Qué es cada foto**: año (o edad de Tiana) y, si querés, una línea por foto. Sin eso los pies van
   vacíos (se ve la foto y nada más).
3. **¿Cápsula normal o con línea de tiempo?** (opción A u B).
4. **El nombre del destino**: *La memoria* es el que estaba en el plan. Alternativas: *Los recuerdos*,
   *Mi cápsula*, *De dónde vengo*.
5. **La frase de cierre** (o la escribo yo y la corregís).
6. **La foto de hoy de Tiana** sigue siendo de R6: si llegó, la cápsula puede cerrar con ella.
