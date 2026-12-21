# Plan · Revisión completa → dejarla perfecta (R0–R6)

> **Estado:** ✅ **`R0`…`R5` ejecutados** (2026-12-21, `D-109`…`D-114`). **`R6` · `og.jpg` ✅ hecho** con la foto grande de la cápsula (`1sfMjC…`, 1600×1066 → 1200×630, 91,7 KB): la foto de Tiana **llegó** por la carpeta del Drive (`D-116`). Queda la **portada mobile 1080×1920** y el **push** (con OK del usuario).
> **Fecha:** 2026-12-21
> **Base:** [`docs/revision-2026-12-21.md`](revision-2026-12-21.md) (el diagnóstico, con lo medido).
> **Manda en:** el orden y el alcance de estos tramos. El plan grande (`plan-invitacion-xv-2026-11-21.md`)
> sigue mandando en fases, cronograma y presupuesto de peso (`D-10`).

Reglas de siempre, que valen para todos los tramos: **un tramo = un commit**; `npm run build` verde antes de
commitear; **nada de librerías nuevas**; el peso no pasa de **3 MB** (`D-10`, hoy ~2,97 MB); docs en español;
**no se pushea sin OK** (1 push = 1 deploy de los 500/mes).

---

## 0. Orden de ejecución

| # | Tramo | Qué resuelve | Tamaño | Archivos |
|---|---|---|---|---|
| **1** | **`R0` · Textos y redacción** ✅ | Lo que "no cierra": **regalos** (T-01/T-02), primera persona (T-03), etc. | ~20 líneas | `src/evento.ts`, `src/components/Universo.tsx`, `index.html` |
| **2** | **`R1` · Docs al día** | Pin de Maps y alias ya ✅; queda como faltante sólo **hora real, nombre definitivo y foto** | sólo docs | `docs/datos-evento.md`, `TASK.md`, `AHORA.md`, `docs/bitacora.md` |
| **3** | **`R2` · Bugs visibles** | Barra de carga con pesos reales · *Copiar alias* con fallback y aviso · `og.jpg` sin caché de 7 días · **"Sábado 6 de febrero"** | ~30 líneas | `src/App.tsx`, `src/components/Universo.tsx`, `src/evento.ts`, `public/_headers` |
| **4** | **`R3` · Atrás del navegador** | El "atrás" de Android / gesto de Safari / flecha del WebView vuelve al mapa y no te saca de la invitación | ~30 líneas | `src/App.tsx` (+ `src/components/Universo.tsx`) |
| **5** | **`R4-a` · Legibilidad** | Piso de **12 px** · contrastes ≥ 4,5:1 · cajas táctiles de **44 px** · zoom permitido (`maximum-scale` / `user-scalable`) | sólo CSS + HTML | `universo.css`, `mapa.css`, `portada.css`, `sonido.css`, `index.html` |
| **6** | **`R4-b` · Teclado y lector de pantalla** | Foco al cambiar de pantalla + `aria-live` · `:focus-visible` global · **Enter** envía el formulario · `<noscript>` | ~35 líneas | `src/components/Universo.tsx`, `src/components/Confirmacion.tsx`, `src/styles/global.css`, `index.html` |
| **7** | **`R5-a` · Cabeceras** | Cabeceras de seguridad + CSP en `_headers` | sólo `_headers` | `public/_headers` |
| **8** | **`R5-b` · Datos e infra** | Backup diario de `servidor/datos` · borrar las 2 confirmaciones y 3 temas de prueba · CORS `127.0.0.1:5199` · métricas · decidir `?debug` | infra | `servidor/`, service file |
| **9** | **`R6` · Foto** | La foto de Tiana + `og.jpg` nuevo (y, si se quiere, una sección nueva) | cuando llegue | — |

**Por qué este orden:** el usuario primero pidió **el texto**; después los bugs que se ven; después lo que
no se ve (atrás, accesibilidad); la infra al final porque no cambia nada de lo que se ve y es la única que
toca el servidor. `R6` espera a la foto.

**Los commits de docs que ya están locales** (`e29f4c3`, `463f762`) se suman a lo que se acumule y **salen
todos en un solo push** cuando el usuario lo pida.

---

## 1. `R0` · Textos y redacción

Detalle completo con "antes / después" en [`revision-2026-12-21.md` §7](revision-2026-12-21.md).
Lo que hay que **decidir antes de tocar** (cada una tiene recomendación):

| Pregunta | Recomendación |
|---|---|
| **Regalos: ¿cuál de las tres redacciones?** (T-01) | **A** · título `Un regalo, si querés` · texto `El regalo es que vengas. Y si además querés sumar algo, te dejo mi alias:` |
| **¿La cuenta es «Thian The GC» de verdad o un nombre real?** (T-02) | Si es literal: mostrar `Alias` / `Titular` como etiquetas y dejar `Thian The GC`; si es un apodo, ¿lleva «(Tiana)» al lado? |
| **Vestimenta en primera persona** (T-03) | `Cualquier color, salvo azul noche y plateado. Yo voy de azul noche.` |
| **`Una noche en el cosmos`** (T-04) | Se decide con la hora real: si es de día, `Un viaje por el cosmos`. |
| **`en el cumple`** (T-05) | `en la fiesta` (o se deja). |
| **Botón `Universo`** (T-06) | `Volver al universo`. |
| **`Sábado 6 de febrero`** (B6) | Sí: la fecha cae sábado. Se arma con un helper en `evento.ts` (`fechaTexto` sigue igual). |

- **Entra:** `senal.titulo`, `senal.texto`, `regalos.titular` (etiquetas en `Universo.tsx`), `orbita.texto`,
  `musica.titulo`, el label del botón de volver, y los textos que el usuario elija.
- **No entra:** precios, CBU, ni "cómo pagar"; nada de secciones nuevas.
- **Terminado cuando:** cada texto elegido está en `evento.ts` (una sola fuente, `D-15`), la sección de
  regalos se lee de corrido sin contradecirse, `npm run build` verde, y una línea `D-109` en `decisiones.md`.
- **Archivos:** `src/evento.ts`, `src/components/Universo.tsx`, `index.html` (`og:description` si cambia el
  título), `docs/decisiones.md` (`D-109`), `docs/bitacora.md`, `AHORA.md`.

---

## 2. `R1` · Docs al día

- **Hoy:** `docs/datos-evento.md`, `TASK.md` y `AHORA.md` siguen marcando 🟡 *pin de Maps* y *alias/CBU*, que
  el usuario ya confirmó como correctos. `datos-evento.md` además tiene un comentario en `evento.ts` que
  dice *"cuando confirme el pin, se cambia `maps`"* (ya no aplica).
- **Entra:** pasar pin y alias a ✅; dejar como faltantes **hora real, nombre definitivo y foto**; corregir el
  comentario de `evento.ts` sobre el pin (sólo comentario, no código); `provisional: true` describe
  nombre + hora.
- **Terminado cuando:** no queda ningún doc marcando como pendiente algo ya confirmado.
- **Archivos:** `docs/datos-evento.md`, `TASK.md`, `AHORA.md`, `docs/bitacora.md` (+ 1 comentario en `evento.ts`).

---

## 3. `R2` · Bugs visibles

| Qué | Arreglo |
|---|---|
| **La barra de carga miente** (B2) | `PESOS_IMG` con los reales: `luna.avif` **91 838** (dice 22 965) y `jupiter.avif` **16 325** (dice 6 495). Son ~80 KB de diferencia: la barra llega a 100 % antes de tiempo. |
| **"Copiar alias" no avisa si falla** (B3) | `catch` con fallback: seleccionar el alias y avisar *"Copiá el alias a mano"* (2 s). |
| **`og.jpg` cachea 7 días** (B5) | Regla propia en `_headers`: `/media/og.jpg` con `max-age=0, must-revalidate`. |
| **"Sábado 6 de febrero"** (B6) | Si el usuario lo eligió en `R0`, entra ahí; si no, acá. |

- **Terminado cuando:** la barra usa pesos reales (verificado contra `du` de `public/media`), copiar alias
  muestra un mensaje siempre (con y sin `navigator.clipboard`), `curl -I https://galaxia.orangetech.com.ar/media/og.jpg`
  no devuelve `max-age=604800`.
- **Archivos:** `src/App.tsx`, `src/components/Universo.tsx`, `src/evento.ts`, `public/_headers`.

---

## 4. `R3` · Atrás del navegador

- **Hoy:** no hay `pushState`/`popstate` en ningún lado. Estando en *Cuándo y dónde*, el atrás de Android
  cierra la invitación o vuelve a WhatsApp.
- **Entra:** al entrar a una sección, `history.pushState({ vista }, '')`; al `popstate`, volver al mapa **sin
  recargar** (reusar `volver()`); al volver con el botón de la pantalla, `history.back()` para no apilar
  entradas.
- **No entra:** router, ni URLs distintas por sección (`/cuando`) — no hace falta.
- **Terminado cuando:** en el navegador: mapa → sección → atrás = mapa; atrás otra vez = página anterior
  (WhatsApp); sin recargar y sin perder el estado de la música.
- **Archivos:** `src/App.tsx`, `src/components/Universo.tsx`.

---

## 5. `R4-a` · Legibilidad (lo que se ve en el celular)

| Qué se midió (390×844) | Arreglo |
|---|---|
| Letras de **9,6–10,6 px**: `.campo span` 0,60 rem, `.astro-nombre`, `.mapa-eyebrow`, `.elegir`, `.cambiar` 0,62 rem, `.s-eyebrow` 0,64 rem, `.volver`/`.sonido` 0,66 rem | Piso **0,75 rem (12 px)** compensando `letter-spacing`; comprobar que el mapa no se desborde. |
| Contrastes: `.pie-eco`/`.pie` al 45 % → **3,8:1**; `.pie-nota` al 30 % → **2,25:1** | Subir a **≥ 62 %** (≈ 6,5:1) y borrar `.pie-nota` si no se usa. |
| Cajas táctiles < 44 px: *Sí, voy* 60×33, *No puedo* 83×33, *Cómo llegar* 143×38, *Copiar alias* 151×38, *Universo* 119×35, *▶* 32×32, *Saltar* 85×29 | `min-height: 44px` + padding (el área invisible crece; el dibujo no cambia). |
| `maximum-scale=1.0, user-scalable=no` en el viewport | Sacarlos; `touch-action: manipulation` en los botones para que el doble toque no haga zoom. |

- **Terminado cuando:** medido con CDP a 390×844 (y 360×640): **ningún** texto visible < 12 px, ninguna caja
  táctil < 44 px, contrastes ≥ 4,5:1, sin desborde horizontal, build verde.
- **Archivos:** `src/components/universo.css`, `src/components/mapa.css`, `src/styles/portada.css`,
  `src/components/sonido.css`, `index.html`.

---

## 6. `R4-b` · Teclado y lector de pantalla

- Al cambiar de pantalla: foco al `h2.s-titulo` (`tabIndex={-1}`) y `aria-live="polite"` en `.s`; al volver,
  foco al botón del cuerpo.
- `:focus-visible` global (hoy sólo en `.cta`, `.mapa-link` e input).
- **Enter** en el formulario de RSVP no hace nada (`onSubmit` vacío) → que valide y muestre el mensaje.
- `<noscript>` con un mensaje mínimo en `index.html`.
- **Terminado cuando:** con teclado se recorre todo el mapa y las 5 secciones sin perderse; Enter en un
  campo envía; con JS apagado hay texto; build verde.
- **Archivos:** `src/components/Universo.tsx`, `src/components/Confirmacion.tsx`, `src/styles/global.css`,
  `index.html`.

---

## 7. `R5-a` · Cabeceras

- Producción manda **sólo** `Cache-Control`. Agregar en `public/_headers`: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`
  (cámara, micrófono, geolocalización off) y una **CSP** con lo que el sitio usa: `self`, `itunes.apple.com`
  (búsqueda de temas), `https://galaxia-api.alejndrogcandia.online`, y lo que pida React/CSS.
- **Terminado cuando:** `curl -I https://galaxia.orangetech.com.ar/` muestra las cabeceras y las 6 pantallas
  siguen funcionando **en producción** (probar búsqueda de música y confirmación).
- **Archivos:** `public/_headers`.

---

## 8. `R5-b` · Datos e infra

| Qué | Arreglo |
|---|---|
| Sin backup de `servidor/datos/` (I2) | timer de systemd diario que copia a `datos/backups/` (o bajar el CSV de `/admin` cada tanto). |
| Datos de prueba en producción (I3) | borrar las 2 confirmaciones (*Ale González*, *Laremo Lacha*) y los 3 temas (*Eminem*, *Control*, *Zoé*) **antes de compartir la invitación**; hoy el público ya muestra 2 estrellas y 3 chispas. |
| CORS local (I4) | sumar `http://127.0.0.1:5199` a `ORIGENES` en `servidor/xv-galaxia-api.service`. |
| Sin métricas (I5) | Cloudflare Web Analytics (sin cookies, gratis). |
| `?debug` (I6) | decidir: dejarlo o sacarlo antes de compartir. |

- **Terminado cuando:** backup corriendo al menos una vez; `/api/cielo` devuelve 0 estrellas y el sitio no
  muestra luces prestadas; el local funciona abriendo por `localhost` y por `127.0.0.1`.
- **Archivos:** `servidor/xv-galaxia-api.service`, `servidor/servidor.mjs` (si hace falta), `docs/entornos.md`.

---

## 9. `R6` · La foto (cuando llegue)

- ✅ **Hecho (2026-12-21):** la foto llegó con la cápsula del tiempo (11 fotos del Drive; la grande, 1600×1066).
  La foto va como **sección propia** (*La memoria*, `C0`–`C3`) y **`og.jpg` se rehízo** con esa foto
  (`crop=1600:840:0:80` → 1200×630, `-q:v 2`, **91 665 B**, ≤ 180 KB; mismo path `/og.jpg`, `max-age=0`).
- **Falta:** portada mobile 1080×1920 (si el material aguanta) y portada de escritorio con foto si se quiere.
- **Terminado cuando:** la foto se ve en la invitación y en la vista previa de WhatsApp.

---

## 10. Lo que este plan NO hace

- No toca el presupuesto de peso (`D-10`), ni el elenco de planetas, ni agrega secciones.
- No instala librerías (router, focus-trap, analytics propio): todo es CSS y ~40 líneas de React.
- No cambia el servidor de confirmaciones (Apps Script/etc. no; el propio sigue como está).
- No pushea: los commits se juntan y se publican cuando el usuario lo pide.
