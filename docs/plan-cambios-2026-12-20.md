# Plan · Cambios pedidos (2026-12-20)

> **Estado:** 📋 plan propuesto · **ningún tramo se construye sin OK explícito**
> **Fecha:** 2026-12-20
> **Manda / lo reemplaza:** manda sobre la parte de **contenido** de [`guia-contenido-2026-11-21.md`](guia-contenido-2026-11-21.md) que toque; el [`plan-invitacion-xv-2026-11-21.md`](plan-invitacion-xv-2026-11-21.md) sigue mandando en fases, cronograma y presupuesto de peso. Las decisiones que salgan de acá se anotan en [`decisiones.md`](decisiones.md).

---

## 0. El pedido del usuario (2026-12-20)

1. **Vestimenta:** que vengan **como quieran**. La cumpleañera va vestida de **azul noche**.
2. **Lugar:** **La Teresa Eventos**, **Calle 237, Pilar Centro** (verificar que exista).
3. **Música de fondo:** una música ambiental. Pregunta: ¿tocar "Iniciar viaje" ya da consentimiento para ponerla?
4. **Cápsula del tiempo:** un lugar con **fotos de Tiana de cuando era chica**.
5. **Un lugar para que los invitados propongan música** (qué tema quieren escuchar).
6. **Un lugar para confirmar asistencia.**
7. Todo esto en **un plan** antes de tocar código.

---

## 1. Verificación de la dirección

| Qué se buscó | Resultado |
|---|---|
| **OpenStreetMap / Nominatim / Photon** — "Calle 237" en Pilar (caja `-34.60,-59.10` a `-34.30,-58.70`) | **0 calles** con ese número. En Pilar Centro las calles tienen **nombre** (Yrigoyen, Tomás Márquez, Lagrave, etc.), no número. |
| **OSM** — lugares con "Teresa" en Pilar | Solo calles *Santa Teresa / Sor Teresa* y el centro comunitario *La Soñada del Pilar (eventos)* en Sor Teresa — **no es el mismo**. |
| **OSM** — locales "eventos/salón/quinta" en Pilar | Ninguno llamado *La Teresa*. |
| **Buscadores web** (DuckDuckGo, Bing, Brave, Google) | Bloqueados desde el servidor (captcha / resultados genéricos). **No se pudo confirmar por web.** |
| **Google Maps** | La página carga pero sin navegador no expone resultados. Pendiente: **link de Google Maps del usuario**. |

**Conclusión:** ⚠️ la dirección **no se pudo corroborar online**. Puede ser: (a) un lugar sin presencia en mapas abiertos, (b) el nombre de la calle como figura en Google Maps (que no siempre coincide con OSM), o (c) un dato a corregir. **Antes de publicar: pasar el link exacto de Google Maps** (o confirmar calle/número y localidad). Mientras tanto se carga **tal como lo dijo el usuario** y se marca 🟡 en `datos-evento.md`, nunca como confirmado.

---

## 2. Análisis de cada pedido

### 2.1 Vestimenta libre
- **Hoy:** `evento.secciones.orbita` = *"Elegante sport galáctico"* + paleta + *"El blanco lo reserva Tiana 🤍"*.
- **Nuevo:** `estilo: "Como quieras"`, texto corto *"No hay código de vestimenta: vení como te guste."* y una línea: *"Tiana va de azul noche."*
- **A decidir:** ¿la paleta de colores (negro/azul noche/plata/dorado) queda como **sugerencia opcional** o se saca? (recomendación: sacarla o dejarla sin carácter de regla).
- **Costo:** mínimo (`evento.ts` + `Universo.tsx` si se saca la paleta).

### 2.2 Música de fondo — ¿el tap es consentimiento?
- **Técnicamente sí, y es lo que exige el navegador:** iOS/Safari y Chrome solo dejan sonar audio si el `play()` ocurre **dentro de un gesto del usuario**. El botón "Iniciar viaje" es ese gesto (el video ya lo usa: `video.play()` dentro del click).
- **Pero el tap no es "consentimiento informado" de que además habrá música.** Recomendación:
  1. **No hacer sonar música durante el video** (el video ya tiene su audio dramático; dos sonidos pelean). En el click se **desbloquea** el audio (se crea el `Audio` y se hace `play()` en volumen 0 dentro del gesto); la música **entra con fade de ~1–1,5 s cuando termina el video** (o directo si se saltó).
  2. **Control visible siempre**: un botón chico de sonido (sin caja, `D-54`), que apaga y prende; recuerda la elección en `localStorage` (`D-45`).
  3. Si `saveData` está activo, **no se baja** el audio; `preload="none"` hasta el click.
  4. **Regla de la guía §6:** un solo medio suena a la vez (música se pausa con el video/whoosh… el whoosh es corto y va encima, ok).
- **Pista:** instrumental libre (Pixabay / Suno), mono 96–128 kbps, loop de 30–45 s con fade, **≤ 300 KB** (`m4a`/`ogg` según soporte; `m4a` anda en iOS/Android/desktop).
- **Archivos:** `public/media/ambiente.m4a`, `src/lib/sonido.ts` (nuevo), `src/App.tsx`, `src/components/Mapa.tsx` (botón/estado), `src/styles/portada.css`, `src/evento.ts` (flag `musica` para apagarla).

### 2.3 Cápsula del tiempo (fotos de Tiana de chica)
- Es **"La memoria"** de la guía (ola 2, hoy ⏸️ en pausa). El pedido la despierta: **solo fotos por ahora** (sin videos ni voces hasta que lo pida).
- **Dónde vive:** 4º destino del mapa — un cuerpo nuevo (**constelación** o **cometa**). Usa la misma máquina del viaje (`Mapa.tsx` + `rincon.ts`), así que ida y vuelta no se rompen.
- **Cómo se ve (propuesta):** las fotos son **estrellas de una constelación**; tocás una y se abre la foto sobre el cielo (con año/frase opcional, sin cajas). Alternativa de la guía: **estela del cometa** (bebé → 15). A elegir.
- **Reglas duras (guía §6):** carga **diferida** (nada se baja hasta abrir la sección) · ≤ 1,8 MB total · **AVIF/WebP ≤ 80 KB c/u**, 1400 px máx · **sin EXIF ni GPS**, nombres neutros (`m01.avif`) · **cero datos en el repo** más allá de las fotos comprimidas · `noindex` ya está.
- **Necesita del usuario:** 8–12 fotos (las que ella elija), enviadas por scp por el túnel a `material/raw/img/memoria/` (los originales no se versionan).

### 2.4 Lugar para que los invitados propongan música ("La banda sonora")
- **Idea:** una sección con dos campos — **tema + artista** (nombre opcional) → se guarda en la **misma planilla** que la confirmación (pestaña *Canciones*), vía el mismo **Google Apps Script** (`$0`, cero infra nueva).
- **En pantalla:** *"¿Qué tema no puede faltar?"* → *"Anotado ✦"* + **total** de temas anotados (sin nombres, misma regla `D-42`). La lista la ve el usuario/DJ en la planilla.
- **Alternativa descartada por ahora:** playlist colaborativa de Spotify (obliga a tener cuenta y saca al invitado del sitio; iframe de terceros = peso y privacidad).
- **Dónde vive:** 5º destino en el mapa (un cuerpo chico — satélite/asteroide) **o** segundo bloque dentro de "Tu estrella". A decidir.

### 2.5 Confirmar asistencia — "Tu estrella" (`E0`–`E2`, ya escrito en la guía)
- **Cómo:** después del impacto (no antes), tarjeta suave **"¿Cómo te llamás? Tu estrella te espera"** + **"Solo mirar"** siempre visible. Al confirmar **se enciende una estrella**; el sitio muestra **solo el total** ("48 estrellas ya están en el cielo"); los nombres viven **solo en la planilla** (`D-42`/`D-44`). Se recuerda en `localStorage` (`D-45`).
- **Backend (`D-46`, pendiente de decisión):** recomendado **Apps Script + Google Sheet** ($0, sin mantenimiento) · alternativa **tablita en el server propio** (control propio, pero hay que mantener backups, HTTPS, disponibilidad). **Decide el usuario.**
- **Campos a definir:** nombre completo · ¿venís? (Sí / No) · cantidad de pases (sí/no) · fecha. El mismo endpoint puede recibir la canción (2.4).
- **Tramos:** `E0` backend → `E1` tarjeta + estrella → `E2` píldora con contador.

---

## 3. Los tramos (uno por commit, en este orden)

| # | Tramo | Qué entra | Terminado cuando | Archivos |
|---|---|---|---|---|
| **D1** | Vestimenta libre | "Como quieras" + "Tiana va de azul noche"; sale la regla y el "blanco reservado" | *Cómo venir* dice que pueden venir como quieran y menciona el azul noche de Tiana | `src/evento.ts`, `src/components/Universo.tsx` (si sale la paleta), `docs/datos-evento.md` |
| **D2** | Lugar real | `lugar`, `direccion`, `maps` de La Teresa Eventos (🟡 a confirmar) | *La cita* muestra La Teresa Eventos · Calle 237, Pilar Centro y *Cómo llegar* abre Google Maps | `src/evento.ts`, `docs/datos-evento.md` |
| **A1** | Música de fondo | `ambiente.m4a` (≤300 KB) + desbloqueo en el tap + fade al terminar el video + botón de sonido + memoria en `localStorage` + `saveData` | no suena nada antes del gesto; al terminar el video entra en loop; se apaga/prende; al recargar respeta la elección; no pesa en el arranque | `public/media/ambiente.m4a`, `src/lib/sonido.ts`, `src/App.tsx`, `src/components/Mapa.tsx`, `src/styles/portada.css`, `src/evento.ts` |
| **E0** | Backend de la planilla | Apps Script `doPost` → Sheet (pestañas *RSVP* y *Canciones*), honeypot, dedupe por nombre normalizado | un nombre y un tema llegan a la planilla; el repetido no duplica | Apps Script (fuera del repo) + `docs/entornos.md` |
| **E1** | Confirmación + estrella | tarjeta suave con "Solo mirar"; al enviar se enciende una estrella; falla de red no rompe; se recuerda en `localStorage` | confirmás y ves tu estrella encenderse; al volver a entrar no pregunta | `src/components/Estrella.tsx`, `src/App.tsx`, `src/styles/portada.css`, `src/evento.ts` |
| **E2** | El cielo (contador) | píldora fija arriba a la derecha con el total de estrellas (nunca nombres) | se ve lleno y vivo sin exponer datos | `src/components/Estrella.tsx`, `src/components/Mapa.tsx`, `src/styles/mapa.css` |
| **B1** | La banda sonora | destino/sección "¿Qué tema no puede faltar?" → mismo Apps Script; "Anotado ✦" + total | un tema se anota y aparece en la planilla; falla de red no rompe; se vuelve al universo | `src/evento.ts`, `src/components/Universo.tsx`, `src/components/Mapa.tsx`, `src/components/mapa.css`, `src/lib/api.ts` |
| **M0** | Tubería de fotos | recibir las fotos por scp → comprimir a AVIF/WebP ≤80 KB (1400 px), nombres neutros, sin EXIF/GPS | fotos en `public/media/` con peso total ≤1,8 MB y sin metadatos | `scripts/memoria.*` (nuevo), `public/media/` |
| **M1** | La cápsula del tiempo | 4º destino "La memoria": constelación/estela con las fotos, carga diferida, vuelo ida/vuelta como los otros cuerpos | se entra desde el mapa, se ven las fotos solo al abrir, ≤1,8 MB, y el viaje de ida y vuelta no corta | `src/components/Mapa.tsx`, `src/components/Universo.tsx`, `src/components/mapa.css`, `src/evento.ts`, `src/lib/rincon.ts` |
| **Q4** | QA + datos finales | celular real, 4G, ahorro de batería, `prefers-reduced-motion`, dirección confirmada | el link está listo para mandar | — |

**Orden recomendado:** D1 → D2 (cuando se confirme la dirección) → A1 → E0 → E1 → E2 → B1 → M0 → M1 → Q4.
Se puede reordenar. Todo es **$0** (salvo conseguir la pista libre).

---

## 4. Preguntas abiertas (para arrancar)

1. **Dirección:** ¿me pasás el link de Google Maps de *La Teresa Eventos* o confirmás "Calle 237, Pilar Centro"? ¿Hora y recepción? (La fecha **2/2/2027** sigue provisional y cae **martes**.)
2. **Vestimenta:** ¿sacamos la paleta de colores o queda como sugerencia opcional?
3. **Música:** ¿te sirve instrumental ambiental en loop? ¿algún estilo/preferencia? ¿OK con que el botón de sonido quede siempre visible y recuerde la elección?
4. **Cápsula:** ¿cuántas fotos (8–12)? ¿las subís por scp como el video? ¿Constelación con la **T** de Tiana, **estela del cometa** u otra? ¿Con año/frase? ¿Solo fotos por ahora?
5. **Canción de invitados:** ¿solo tema + artista, nombre opcional? ¿Mostramos solo el total? ¿Va como 5º destino o dentro de "Tu estrella"?
6. **Confirmación:** ¿preguntamos "¿Venís?" (Sí/No) y cantidad de pases? ¿Backend: **Apps Script + Sheet** (recomendado, $0) o **server propio** (`D-46`)?
7. ¿"La memoria" es 4º destino en el mapa y "Tu estrella" queda como píldora fija arriba a la derecha?

---

## 5. Reglas que no cambian

- Un tramo = un commit, `npm run build` verde, **sin push** hasta OK (1 push = 1 deploy de los 500/mes).
- Primera pantalla ≤ 600 KB · cápsula ≤ 1,8 MB **con carga diferida** · un solo medio suena a la vez.
- Fotos de una menor: `noindex`, nombres neutros, sin EXIF/GPS, sin nombre completo en pantalla.
- Cero datos de invitados en el repo · todo apagable desde `evento.ts`.
- `prefers-reduced-motion` y `saveData` no se rompen nunca.
