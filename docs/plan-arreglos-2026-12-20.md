# Plan · Arreglos y verificaciones (2026-12-20) · v2

> **Estado:** ✅ **cerrado y publicado** (aprobado 2026-12-20 15:15; `FIX-1`…`FIX-5` y `V2` commiteados en local y publicados en el push del 2026-12-20, `87f00f2`→`e6a76df`, 1 deploy).
> **Decidido:** la **música de fondo se queda** y se arregla (`FIX-2`) · **V2 = opción A**
> (constelación abierta en el cielo, sin disco) · orden FIX-1 → FIX-2 → FIX-3 → FIX-4 → V2.
> **Cómo se verificó:** Chromium headless con CDP contra el dev local (`localhost:5199`) y la API
> (`localhost:5198`), viewport 390×844, instrumentando `HTMLMediaElement.prototype.play/pause` para
> ver qué suena y qué no. La producción (`galaxia.orangetech.com.ar`) sirve el mismo bundle que el dev.
> **Manda:** sobre los tramos `E1`, `B1`, `A1`, `V1` del [`plan-cambios-2026-12-20.md`](plan-cambios-2026-12-20.md).

---

## 1. Lo que dijiste y qué dio la verificación

| Lo que dijiste | Verificado | Resultado |
|---|---|---|
| "La sección ¿Venís? no me aparece para poner un nombre, sólo la pregunta" | ✅ **reproducido** | **Bug real y grande.** La clase `.estrella` del contenedor de la sección choca con la `.estrella` del indicador de carga de la portada (`portada.css:461`: `width: 11px; clip-path: polygon(…estrella…)`). Todo el formulario (y el eco) queda recortado a una estrellita de 11 px. Medido: el contenedor `.estrella` mide **12 px** de ancho, los `<input>` miden **13 px** y caen en `top: 855` / `936` (fuera de los 844 de pantalla). |
| "La música te deja poner varios temas" | ✅ **confirmado** | El servidor sólo deduplica **el mismo** artista+tema. Cada "Cambiar tema" agrega una fila nueva; un mismo celular puede proponer temas ilimitados (la sección promete *"Una por persona"*). `musica.json` en producción ya tiene 1 (tu prueba). |
| "Los adelantos no se cortan / si salgo de la ruta no se corta" | ❌ **no se reprodujo** | Instrumentado: al tocar ▶ en otro tema, el anterior queda `paused` (suena **uno** a la vez); al tocar *Universo*, el adelanto se pausa y vuelve la música de fondo. Pero: no hay estado de carga/error si el streaming de Apple se frena (en 4G malo se *siente* como que se corta), se crea un `new Audio` nuevo cada vez y en iOS no se pudo probar (Q4). |
| "La música de fondo se buguea / se corta / vuelve" | 🟡 **en parte reproducido** | **Bug real reproducido:** si apagás la música con el botón **mientras suena un adelanto**, al volver al mapa la música de fondo **se vuelve a encender** (`aria-pressed=false` y `ambiente.m4a` en `paused:false`). Causa: el `useEffect` de limpieza de `Musica` captura `alPrevio` del primer render (closure con `sonando=true` viejo). Además, por lectura de código: (a) **"Saltar" no desbloquea el audio** (`saltar()` → `entrar()`, nunca llama a `desbloquear()`; en iOS la música puede no arrancar nunca); (b) `reanudarContexto()` sólo hace `resume()` si el estado es `suspended` — en iOS tras una interrupción queda `interrupted` y no resume; (c) el fundido usa `requestAnimationFrame` (si se oculta la pestaña queda a mitad de camino). **El loop de 40 s en Chrome empalma sin salto** (`currentTime` 39,85 → 40 → 0,14 en la muestra siguiente); el m4a tiene 23 ms de priming AAC y en iOS Safari el loop de AAC suele dejar un microsilencio — a medir en celular antes de tocar nada. |
| "El fondo negro, círculo negro con estrellas, no me gusta" | ✅ **confirmado** | `.constelacion .astro` es un disco de `clamp(92px, 28vw, 118px)` con fondo oscuro, gradientes y halo (`mapa.css:420-439`), y en la sección `.planeta-fondo.constelacion` repite ese disco a `min(58vw, 460px)` arriba a la derecha. Es literalmente un círculo negro con puntitos. |

---

## 1-bis. Barrido de toda la invitación (2026-12-20, antes del OK)

El usuario preguntó si se había analizado **toda** la invitación. Se midió cada pantalla con CDP a
**360×640, 390×844 y 1366×768** (portada, mapa y las 5 secciones): desbordes, elementos fuera de
pantalla, anchos chicos.

| Pantalla | 360×640 | 390×844 | 1366×768 |
|---|---|---|---|
| Portada (cargando → CTA) | ok | ok | ok |
| Mapa (5 cuerpos + botón Música) | ok, ninguno se pisa | ok | ok |
| La cita (`cuando`) | ok, sin scroll | ok | ok |
| El brillo (`vestimenta`) | ok | ok | ok |
| Un detalle (`regalos`) | ok | ok | ok |
| La banda sonora (`musica`) | ok | ok | ok |
| **Tu estrella (`confirmar`)** | ❌ **roto** (contenedor 9 px; `scrollHeight` 800 en 640) | ❌ **roto** (11 px; `999/986` en 844) | ❌ **roto** (11 px; `954` en 768) |

Conclusión: **el único formulario roto es el de confirmación** (colisión `.estrella`, FIX-1); el resto
entra sin scroll. **Sin auditar todavía** (no se puede desde el servidor): celular real + 4G, navegador
interno de WhatsApp, `prefers-reduced-motion`, contraste de textos, accesibilidad y copia. Va a `TASK.md`.

---

## 2. Los tramos (un commit cada uno, en este orden)

### FIX-1 · La confirmación se ve (es lo único roto de verdad) — 3 archivos
- **Qué:** renombrar el contenedor `<div className="estrella">` de `Confirmacion.tsx` (p. ej. `estrella-conf`)
  y sus selectores en `universo.css`; y **acotar** las reglas de la estrella de carga de `portada.css` a
  `.cta-carga-estrellas .estrella` (mata la colisión de raíz).
- **Archivos:** `src/components/Confirmacion.tsx`, `src/components/universo.css`, `src/styles/portada.css`.
- **Terminado cuando:** a 390×844 y 360×640 se ven *Nombre*, *Apellido* y los dos botones, se puede
  escribir y enviar; el eco ("Listo, …") también se ve completo. Verificado con captura + medición.
- **Por qué primero:** es la pantalla que hoy no deja confirmar. `D-90`.

### FIX-2 · Música de fondo: que no se vuelva sola y que arranque siempre — 3 archivos
- **Qué:**
  1. `App.tsx`: `alPrevio` estable leyendo el estado por `ref` (`sonandoRef`) — mata el resurrección
     tras apagar con adelanto sonando.
  2. `App.tsx`: `saltar()` llama a `musica().desbloquear()` (el tap de Saltar es gesto válido).
  3. `musica.ts`: `reanudarContexto()` hace `resume()` si `ctx.state !== 'running'` (cubre `interrupted` de iOS).
  4. `musica.ts`: el fundido usa `setTimeout` (o rAF + `visibilitychange`) para no quedar colgado con la
     pestaña oculta.
- **Archivos:** `src/App.tsx`, `src/lib/musica.ts`, `src/components/Musica.tsx` (limpieza).
- **Terminado cuando:** apagar con adelanto sonando + volver al mapa deja la música **apagada**;
  saltar el video y esperar el velo deja la música sonando; sin errores de consola. `D-91`.
- **Loop:** no se toca hasta medir en el celular real. Si se escucha el saltito cada 40 s, la pista pasa
  a 2–3 min (~380–570 KB a 48 kbps) o se cambia el loop a Web Audio; se decide con la medición.

### FIX-3 · Adelantos a prueba de iOS y de mal 4G — 2 archivos
- **Qué:** un solo `HTMLAudioElement` reutilizable (cambia `.src`, no crea uno nuevo); detener con
  `pause()` + `removeAttribute('src')` + `load()` (iOS ignora a veces `pause()` en elementos fuera del DOM);
  estados `waiting` / `playing` / `ended` / `error` → "Cargando…" y "No se pudo escuchar el adelanto";
  `pagehide` y `visibilitychange` callan el adelanto; el "cállate que ya no hay preview" sale del callback
  estable de FIX-2.
- **Archivos:** `src/components/Musica.tsx`, `src/components/universo.css` (estado de carga).
- **Terminado cuando:** ▶ en otro tema corta el anterior de inmediato; salir de la sección o cambiar de
  app corta el adelanto; con red lenta se ve "Cargando…" y nunca queda un botón trabado. `D-92`.

### FIX-4 · Un tema por dispositivo (que no se acumulen) — 3 archivos
- **Qué:** el cliente genera un id de dispositivo (aleatorio, `localStorage` `xv-galaxia:dispositivo`) y lo
  manda en `POST /api/musica`; el servidor **reemplaza** el tema del mismo dispositivo en vez de sumar
  uno nuevo (y lo guarda sin agregarlo al conteo). Si el id falta (clientes viejos / curl), se comporta
  como hoy.
- **Archivos:** `servidor/servidor.mjs`, `src/lib/api.ts`, `src/components/Musica.tsx`.
- **Terminado cuando:** elegir A y después "Cambiar tema" → B deja **un** tema en `musica.json` y el
  contador del mapa no sube; dos dispositivos distintos siguen sumando dos. `D-93`.
- ⚠️ `servidor.mjs` va en el próximo deploy, pero la API corre en el server: hay que reiniciar
  `xv-galaxia-api` (`systemctl --user restart xv-galaxia-api`) al terminar — es el mismo repo, sin push.

### V2 · La constelación sin "círculo negro" — ✅ **opción A** — 3 archivos
- **Qué (opción A, elegida):** reemplazar el disco (`.constelacion .astro`) por una **constelación de
  verdad, abierta en el cielo**: sin fondo, sin `border-radius`, sin halo circular. Un asterismo de
  ~110 px: estrellas unidas por **líneas finísimas** (`rgba(180,220,255,.35)`), dibujado con CSS
  (`.linea-const` giradas) o un `svg` inline. Cada confirmación **enciende una estrella más** del
  asterismo (hasta 9) — las demás están apagadas, tenues, como un trazo que todavía no se llenó.
  En la sección `confirmar` **no hay cuerpo de fondo**: queda el cielo y nada más.
- **Archivos:** `src/components/Mapa.tsx`, `src/components/mapa.css`, `src/components/Universo.tsx`.
- **Terminado cuando:** a 390×844 y 1366×768 la constelación se lee como estrellas y no como un disco;
  sigue siendo clickeable y con contador; el vuelo (`medirRincon()`) funciona igual que hoy.
- **Ojo:** toca `V1` (el cielo del mapa) y el vuelo del cuerpo; es el tramo más "visual" de los cinco. `D-94`.
  Las opciones B (integrada al cielo) y C (sólo sacar el disco) quedan descartadas.

---

## 3. Orden, tamaño y commits

| # | Tramo | Archivos | ~líneas | Commit | Estado |
|---|---|---|---|---|---|
| 1 | **FIX-1** · confirmación visible (`.estrella-conf`) | 3 | 15 | 1 | ✅ |
| 2 | **FIX-2** · música de fondo (no resucita, arranca siempre) | 2 | 40 | 1 | ✅ |
| 3 | **FIX-3** · adelantos a prueba de iOS/4G | 2 | 60 | 1 | ✅ |
| 4 | **FIX-4** · un tema por dispositivo | 3 | 50 | 1 | ✅ |
| 5 | **V2** · constelación abierta (opción A) | 4 | 90 | 1 | ✅ |
| 6 | **FIX-5** · una confirmación por dispositivo (RSVP con id) | 3 | 25 | 1 | ✅ |

**Regla de esta tanda:** un tramo = un commit local en `main`, build verde (`npm run build`), una línea en
`docs/bitacora.md` y `AHORA.md` al día. **Sin push** hasta que el usuario lo pida (1 push = 1 deploy).

## 4. Decisiones y pendientes

1. **Música de fondo: se queda.** Recomendación aceptada el 2026-12-20: se arregla con FIX-2 y no se
   apaga por defecto. El único riesgo abierto es iOS (interrupción / loop del AAC).
2. **V2: opción A** (constelación abierta en el cielo, sin disco).
3. **Para el usuario, cuando pueda (celular con WiFi):**
   - ¿el "se corta" de la música de fondo pasa **cada ~40 s** (empalme del loop) o **cuando cambiás de
     app / bloqueás** (interrupción del sistema)? Sirve para decidir el loop.
   - ¿los adelantos de Apple cortan a los pocos segundos o directamente no arrancan?
4. Sigue en pie: **datos reales** (fecha, hora, recepción, pin) y **fotos de Tiana**.
5. **Sin auditar todavía** (va a `TASK.md`): celular real + 4G, navegador interno de WhatsApp,
   `prefers-reduced-motion`, contraste de textos, accesibilidad y copia.
