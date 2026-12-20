# Plan · Cambios pedidos (2026-12-20)

> **Estado:** 📋 plan propuesto · **ningún tramo se construye sin OK explícito**
> **Fecha:** 2026-12-20 (actualizado 14:10)
> **Manda / lo reemplaza:** manda sobre la parte de **contenido** de [`guia-contenido-2026-11-21.md`](guia-contenido-2026-11-21.md) que toque; el [`plan-invitacion-xv-2026-11-21.md`](plan-invitacion-xv-2026-11-21.md) sigue mandando en fases, cronograma y presupuesto de peso. Las decisiones que salgan de acá se anotan en [`decisiones.md`](decisiones.md).

---

## 0. El pedido del usuario (2026-12-20)

1. **Vestimenta:** que vengan **como quieran**. La cumpleañera va vestida de **azul noche**. **Se saca la paleta** (confirmado por el usuario).
2. **Lugar:** **La Teresa Eventos**, **Calle 237, Pilar Centro** — ✅ link de Google Maps recibido.
3. **Música de fondo:** instrumental ambiental *"que sea linda, después cambiamos"*.
4. **Cápsula del tiempo:** fotos de Tiana de chica — **⏸️ stand by** (las fotos llegan después).
5. **Canción de invitados:** el usuario pregunta si hay **API de Spotify** para elegir el tema que pase el DJ.
6. **Confirmación de asistencia:** **solo "¿venís?" (Sí/No)**. Pregunta: ¿hace falta un servidor? ¿se puede usar el **servidor propio**?

---

## 1. La dirección — ✅ validada con el link del usuario

- Link de Google Maps (`La Teresa Eventos`, place `0x95bc9b325f963867:0x6004b1f7caeb192a`): la ficha existe con la dirección
  **"Calle 237, B1629 Pilar Centro, Provincia de Buenos Aires"**.
- ⚠️ **A mirar:** las coordenadas que devuelve el HTML de ese link caen en **Barrio Armenia, Del Viso (B1664)** (puede ser sólo el centro del mapa). Confirmar que el pin marque el lugar.
- **Falta:** hora y recepción · fecha (2/2/2027 sigue provisional y cae martes).
- **Link para el botón "Cómo llegar":** `https://www.google.com/maps/search/?api=1&query=La+Teresa+Eventos%2C+Calle+237%2C+B1629+Pilar+Centro%2C+Buenos+Aires` (o el link del usuario).

## 2. Vestimenta — decisión cerrada

- **Sale la paleta de colores** y sale el "blanco reservado".
- Queda: **"Vengan como quieran"** + una línea: **"Tiana va de azul noche."**
- **Recomendación sobre "elegante sport":** no como regla, sino como **sugerencia suave**:
  *"Vengan como quieran — si les gusta la idea, elegante sport."* Así no obliga a nadie ni deja a alguien
  "mal vestido".

## 3. Música de fondo

- Igual que lo propuesto: el tap de "Iniciar viaje" **desbloquea** el audio (lo exige el navegador), pero la
  música **entra con fade cuando termina el video**; botón de sonido siempre visible que recuerda la elección.
- Pista: instrumental ambiental libre (Pixabay/Suno), mono ~96–128 kbps, loop 30–45 s, ≤ 300 KB.
  **"Algo lindo y fácil de cambiar"**: el archivo es uno (`public/media/ambiente.m4a`) y se reemplaza sin tocar código.

## 4. Canción de invitados — ¿Spotify API?

**Sí hay API de Spotify (`Web API`), pero conviene mirar las dos formas:**

| Opción | Cómo funciona | Pro | Contra |
|---|---|---|---|
| **A · Playlist colaborativa (recomendada para ya)** | El usuario crea una playlist en Spotify y la marca **colaborativa**; en la sección "La banda sonora" va el **link / QR**. Cada invitado agrega el tema desde su Spotify y el DJ ve la lista en Spotify. | **0 backend, 0 código, 0 mantenimiento, $0**. La mejor lista la ve el DJ directo. | Requiere cuenta de Spotify (gratis sirve) y salir del sitio. |
| **B · Buscador dentro de la invitación** | El invitado escribe "tema — artista"; el sitio busca con **Spotify Web API** (`/v1/search`), elige de la lista y el tema queda guardado (planilla o servidor propio). | Todo dentro de la invitación, sin cuenta Spotify. | Necesita **Client ID + Secret** (app de Spotify gratis) y **un proxy/backend** para no exponer el Secret; más tramos y mantenimiento; respetar límites de la API. |

**Recomendación:** **A** ahora (se puede construir en un tramo minúsculo), y **B** sólo si el usuario quiere el buscador embebido. En los dos casos, `evento.ts` guarda el link/flag.

## 5. Confirmación de asistencia — ¿servidor?

**No hace falta un servidor** para 100 invitados, pero **sí se puede usar el servidor propio**. Dos caminos:

| Opción | Cómo | Pro | Contra |
|---|---|---|---|
| **1 · Google Apps Script + Google Sheet** (recomendada) | Apps Script `doPost` escribe en una planilla. Cero infra. | $0, sin mantenimiento, la lista se ve en Google. | Otro dominio; difícil de versionar. |
| **2 · Servidor propio (`server-tic`)** | Endpoint chico (ej. Node + SQLite o JSON) detrás del túnel de Cloudflare, subdominio o path propio (`https://…/api/rsvp`), CORS sólo para `galaxia.orangetech.com.ar`, freno por IP/día, honeypot y export CSV. | Control y datos propios; ya hay servidor y experiencias parecidas. | Hay que mantener backup, permisos y disponibilidad; **rompe la regla actual** ("sin backend propio", `D-06`) → se anota decisión nueva. |

- **Qué se pide (mínimo, como pidió el usuario):** **nombre completo** + **¿venís? (Sí / No)** + fecha.
  Sin cantidad de pases. Sin mostrar nombres en pantalla: al confirmar **se enciende una estrella** y se
  muestra solo el **total** (`D-42`/`D-44`); los nombres sólo en la planilla/base. "Solo mirar" siempre.
- **Decisión del usuario:** ¿opción **1** (Apps Script) o **2** (servidor propio)? Si es la 2: ¿en qué
  dominio/path y qué se usa para guardar (SQLite recomendado / JSON / otra)?

---

## 6. Los tramos (uno por commit, en este orden)

| # | Tramo | Qué entra | Terminado cuando | Estado |
|---|---|---|---|---|
| **D1** | Vestimenta libre | "Vengan como quieras" + "Tiana va de azul noche"; **sale la paleta** | *Cómo venir* lo dice y no queda ninguna regla de dress code | 🟢 listo para arrancar |
| **D2** | Lugar real | `lugar`, `direccion`, `maps` de La Teresa Eventos + hora (falta) | *La cita* muestra el lugar y *Cómo llegar* abre Google Maps | ⏳ falta hora/pin |
| **A1** | Música de fondo | `ambiente.m4a` + desbloqueo en el tap + fade al terminar el video + botón de sonido + memoria | no suena nada antes del gesto; al terminar el video entra en loop; se apaga/prende | 🟢 listo |
| **E0** | Backend confirmación | Apps Script **o** endpoint en server propio (según decisión) | un "Sí/No" con nombre llega y el repetido no duplica | ⏳ decisión |
| **E1** | Confirmación + estrella | tarjeta suave con "Solo mirar"; al enviar se enciende una estrella; se recuerda | confirmás y ves tu estrella; al volver a entrar no pregunta | ⏳ |
| **E2** | El cielo (contador) | píldora fija con el total de estrellas (nunca nombres) | se ve vivo sin exponer datos | ⏳ |
| **B1** | La banda sonora | link/QR de playlist colaborativa **o** buscador Spotify (opción A/B) | el invitado llega a la playlist o propone el tema | ⏳ decisión A/B |
| **M0–M1** | Cápsula del tiempo | fotos → AVIF/WebP ≤80 KB sin EXIF → 4º destino en el mapa | ⏸️ stand by (fotos llegan después) | ⏸️ |
| **Q4** | QA + datos finales | celular real, 4G, ahorro, reduced-motion, dirección confirmada | link listo para mandar | ⏳ |

**Orden sugerido:** D1 → A1 → E0 → E1 → E2 → B1 → D2 (cuando estén hora/pin) → M (cuando lleguen fotos) → Q4.

## 7. Reglas que no cambian

- Un tramo = un commit, `npm run build` verde, **sin push** hasta OK (1 push = 1 deploy de los 500/mes).
- Primera pantalla ≤ 600 KB · cápsula ≤ 1,8 MB diferida · un solo medio suena a la vez.
- Fotos de una menor: `noindex`, nombres neutros, sin EXIF/GPS.
- Cero datos de invitados en el repo · todo apagable desde `evento.ts`.
- `prefers-reduced-motion` y `saveData` no se rompen nunca.
- Cambiar de backend (a server propio) se anota en `decisiones.md` (`D-06`/`D-46`).
