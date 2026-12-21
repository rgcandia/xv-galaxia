# TASK — backlog abierto

> Lo pendiente que **no** es tramo de nadie. Si algo de acá se vuelve urgente, se promueve a tramo del
> [rearmado](docs/guia-contenido-2026-11-21.md) y se le escribe su «terminado cuando».
> **Regla:** acá se anota, no se construye.

## 🔴 Bloqueantes (frenan el plan)

- [ ] **Datos del evento** — lugar + Maps ✅, dress code ✅, alias/titular ✅. **Falta: la hora real** (hoy 12:00 hs provisoria, `D-108`) y el nombre definitivo. Pasan por `src/evento.ts`.
- [ ] **Confirmar nombre y hora** — fecha ✅ sábado 6 de febrero de 2027 (`D-106`); sigue `provisional: true` por el nombre y la hora.
- [ ] **Foto de Tiana** — es lo único que falta del contenido (`R6`).
- [ ] **Material de Tiana** — fotos de bebé y videos. Se piden **cuando se defina "La memoria"** (hoy en pausa).

## ✅ Promovidos a tramo (2026-11-21)

Ya tienen su tramo escrito en [`docs/guia-contenido-2026-11-21.md`](docs/guia-contenido-2026-11-21.md); no se
trabajan desde acá.

| Antes era una idea acá | Ahora es |
|---|---|
| El cielo de sus invitados (estrella por confirmación) | `E0` · `E1` · `E2` |
| Su constelación / cápsula de voz | `M1` · `M3` (⏸️ en pausa) |
| Rotación lenta de los cuerpos | `Q3` |
| `U4` La llegada | `Q1` |
| `U5` El latido que invita a tocar | `Q2` |

> **2026-12-20 · pedido nuevo — plan v3** ([`plan-cambios-2026-12-20.md`](docs/plan-cambios-2026-12-20.md)):
> vestimenta libre "vengan como quieran" + "Tiana va de azul noche" (`D1`), lugar "La Teresa Eventos" (`D2`),
> música de fondo (`A1`), **canción de invitados con buscador dentro de la web** — iTunes Search, gratis y sin
> registro (`B1`), **confirmación con nombre y apellido en el servidor propio** (`E0`–`E1`, listado `/admin` + CSV
> + mail por confirmación; rompe el "sin backend" del descartado de abajo), **cada confirmación enciende una
> estrella** (`E2`) y **el cielo de Tiana**: constelación / cometa / planeta clickeables que llevan a cada sección
> (`V1`). Cápsula del tiempo con fotos de Tiana de chica (`M0`–`M1`, ⏸️ stand by).
> **Propuesto, esperando OK** — no se construye desde acá.

## 🟡 Ideas anotadas (no se construyen)

- [ ] **El cohete con humo** como indicador de carga — descartado por ahora (se lee infantil); si vuelve, va
      como **ícono del botón "Iniciar viaje"**, no como loader.
- [ ] **El eclipse** — la Luna cruzando el resplandor del Sol como transición de llegada al universo.
- [ ] **Los cráteres de la Luna** como álbum: tocás un cráter y se abre un recuerdo.
- [ ] **El álbum orbital** — las fotos orbitando la Luna despacio (ojo: batería).
- [ ] **La estela del cometa** — recorrido de su vida, bebé → 15, deslizando.
- [ ] **"Has viajado X millones de km"** — contador de años → kilómetros alrededor del Sol.
- [ ] **Muro de mensajes** — los invitados le dejan una frase; se puede proyectar en la fiesta.
- [ ] **Modo "sin sonido" explícito**, además del mute.
- [ ] **Sombra de Saturno sobre el anillo** (el planeta eclipsa la mitad del anillo).

## 🔵 Infra / calidad

- [ ] **Pedir la imagen mobile en 1080×1920** (la actual es 768 px de ancho: se escala 1.5× en pantallas modernas).
- [ ] **Audio ambient** — pista instrumental libre (Suno / Pixabay), mono 128 kbps, 40 s con loop y fade-in.
- [ ] **QR para la tarjeta física** (si hay invitación impresa).
- [ ] **Métricas** — Cloudflare Web Analytics (sin cookies): cuántos abrieron, cuántos confirmaron.

## ⚪ Descartado (queda como registro)

- **Parallax de los cuerpos con `pointermove`** — se probó (`P1`), se sintió tosco en el celular y se revirtió
  (`2289cff`). La profundidad la dan las capas, no el dedo. **No se reintenta.**
- **El porcentaje en la carga** — lo reemplazan las tres estrellas (`D-37`).
- **Three.js / R3F real** — se evalúa recién si el 2.5D no alcanza. Es el riesgo #1 de crashes en el WebView de WhatsApp.
- **Lenis (scroll con inercia)** — pelea con el pull-to-refresh. Solo se reconsidera para desktop.
- **Base de datos propia / backend Node** — la confirmación iba a Apps Script + Sheet. Cero infra.
  ⚠️ Revisado 2026-12-20: el usuario pidió **servidor propio** para la confirmación (plan v3 §5, `E0`).
- **Tailwind** — CSS plano con variables cubre el caso y pesa 0 en runtime.

## Después de la revisión 2026-12-21 (`R5-b`)

- [ ] **Cloudflare Web Analytics** — activar en el dashboard (gratis, sin cookies); no se puede por código.
- [ ] **Timer de backup** — `servidor/backup.mjs` está listo; falta el timer de systemd (o correrlo a mano).
- [ ] **`?debug`** — se deja: es un query param oculto, no molesta.

## Auditoría de la invitación (2026-12-20) — lo que falta mirar

- Celular real (Android e iOS) con 4G y ahorro de datos: video warp, música de fondo (¿corta cada ~40 s o al cambiar de app?), adelantos de Apple.
- Navegador interno de WhatsApp / Instagram.
- `prefers-reduced-motion`: recorrer el sitio con la opción activada.
- Contraste de textos sobre el cielo, accesibilidad (teclado, lectores) y repaso de la copia.
