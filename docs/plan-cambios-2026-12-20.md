# Plan · Cambios pedidos (2026-12-20) · v3

> **Estado:** ✅ **construido y publicado** — D1, A1, E1, E2, B1, V1 y D2 hechos (un commit por tramo) y publicados en el push del 2026-12-20 (`87f00f2`→`e6a76df`, 1 deploy).
> `E0` ✅ **publicado**: API en `https://galaxia-api.alejndrogcandia.online` (túnel propio + `systemd --user`); **sin mail** (`D-89`): el listado se ve en la ruta protegida `/admin?llave=…`.
> `M` (cápsula) ⏸️ stand by hasta que lleguen las fotos. `Q4` pendiente: QA en celular real + datos que faltan.
> **Fecha:** 2026-12-20 (v5, 14:50)
> **Manda / lo reemplaza:** manda sobre la parte de **contenido** de [`guia-contenido-2026-11-21.md`](guia-contenido-2026-11-21.md) que toque; el [`plan-invitacion-xv-2026-11-21.md`](plan-invitacion-xv-2026-11-21.md) sigue mandando en fases, cronograma y presupuesto de peso. Las decisiones que salgan de acá se anotan en [`decisiones.md`](decisiones.md).

---

## 0. Lo que decidió el usuario (2026-12-20, 3ª vuelta)

1. **Vestimenta:** *"vengan como quieran"* + **"Tiana va de azul noche"**. Fuera la paleta. ✅ decidido.
2. **Cada persona que confirma enciende una estrella.** ✅ decidido.
3. **Confirmación:** **nombre y apellido** + ¿venís? (Sí/No), sobre **el servidor propio** ("no gastamos nada, solo tiempo, y queda más profesional"). Quiere **poder ver el listado** de alguna manera **y/o un mail por cada invitado que confirma**. ✅ decidido el backend.
4. **Música de invitados:** buscador **dentro de la propia web**, con opciones **que no sean Spotify**, fáciles y gratuitas. *"Si Spotify es gratuito lo hacemos."* → comparativa abajo (§4).
5. **Resultado final:** fotos, confirmaciones y música **visualizados como estrella / planeta / cometa**, clickeables, que lleven a su sección (§6).
6. **Cápsula (fotos de chica):** ⏸️ stand by hasta que lleguen las fotos.
7. **Música de fondo:** instrumental lindo, *"después cambiamos"*. ✅ decidido.

---

## 1. La dirección — ✅ validada con el link del usuario

- Ficha de Google Maps `La Teresa Eventos` (`0x95bc9b325f963867:0x6004b1f7caeb192a`) con dirección
  **"Calle 237, B1629 Pilar Centro, Provincia de Buenos Aires"**.
- ⚠️ Las coords del HTML caen en **Barrio Armenia, Del Viso (B1664)** (puede ser sólo el centro del mapa). Confirmar pin.
- **Falta:** hora y recepción · fecha (2/2/2027 sigue provisional y cae martes).
- **Link sugerido para "Cómo llegar":** `https://www.google.com/maps/search/?api=1&query=La+Teresa+Eventos%2C+Calle+237%2C+B1629+Pilar+Centro%2C+Buenos+Aires`

## 2. Vestimenta — cerrado

- Sale la paleta y sale el "blanco reservado". Queda: **"Vengan como quieran."** + **"Tiana va de azul noche."**
- Opcional (a confirmar): sumar la sugerencia suave *"si les gusta la idea, elegante sport"*. Si no, no va.

## 3. Música de fondo

Sin cambios: el tap de **"Iniciar viaje"** desbloquea el audio (lo exige el navegador) y la música **entra con
fade al terminar el video**; botón de sonido siempre visible que recuerda la elección (`localStorage`);
`ambiente.m4a` mono 96–128 kbps, loop 30–45 s, **≤ 300 KB**, reemplazable sin tocar código; `saveData` la apaga.

## 4. Canción de invitados — buscar DENTRO de la web, gratis

**Probado hoy desde el servidor** (con `Origin: https://galaxia.orangetech.com.ar`):

| Opción | Cuenta / clave | ¿Se llama desde el navegador? | ¿Suena en la web? | Catálogo | Veredicto |
|---|---|---|---|---|---|
| **iTunes Search API (Apple)** | **ninguna** (sin registro, sin clave) | ✅ **sí** (`Access-Control-Allow-Origin: *`) | ✅ preview de **30 s** (`previewUrl`) | comercial, enorme, `country=AR` | 🟢 **la más fácil y gratis** |
| **Deezer API** | ninguna | ❌ no (sin cabecera CORS → por nuestro servidor) | ✅ preview 30 s | comercial | 🟡 plan B |
| **Spotify Web API** | app de desarrollo **gratis**, pero exige **token** (hoy: 401 sin token) → lo pide nuestro servidor | ❌ (por servidor) | ⚠️ link a Spotify (escuchar = cuenta gratis); `preview_url` puede venir vacío | comercial | 🟡 $0 pero más piezas y el invitado necesita cuenta |
| **MusicBrainz** | ninguna | ❌ (sin CORS → servidor) | ❌ sólo metadatos, 1 req/s | abierto | 🟡 para normalizar nombres |
| **Audius / Jamendo** | ninguna / clave gratis | ❌ | ✅ | catálogo no comercial | 🔴 no sirve para temas de moda |

**Recomendación: iTunes Search API, directo desde la web.**
- El invitado escribe *"tema o artista"*, ve 5–8 resultados (tema, artista, disco, tapa, **escuchar 30 s**, **elegir**),
  elige uno y listo. **No sale de la invitación, no crea cuenta, no instala nada, cuesta $0.**
- Al escuchar el preview, **se pausa la música de fondo** (un solo medio a la vez) y vuelve al terminar.
- Al elegir se guarda **artista + tema + link** por `POST /api/musica` en **nuestro servidor** (§5).
  Un tema por persona (se puede cambiar); **el sitio nunca muestra nombres ni la lista**.
- Si algún día Apple no alcanza: la misma pantalla puede pedirle la búsqueda a **Deezer vía nuestro servidor**
  (cambia una línea, sin tocar la UI).
- **Spotify queda descartado por ahora**: es gratis como *app de desarrollador*, pero exige token, backend
  y que el invitado tenga cuenta de Spotify para escuchar. iTunes da lo mismo sin nada de eso.

## 5. Confirmación — en el SERVIDOR PROPIO

**Qué se pide (mínimo):** **Nombre**, **Apellido**, **¿Venís? Sí / No**. Nada más (sin cantidad de pases, sin mail).

**¿Teléfono? ¿Mail? ¿Correo de confirmación al invitado? — recomendación: NO (ninguno de los tres).**
- **Teléfono: nunca.** Son amigos de una menor; un número no hace falta para saber quién viene y es un dato
  sensible que no queremos guardar en un servidor.
- **Mail del invitado: no por ahora.** Para mandarle un correo de confirmación hay que pedírselo → suma un campo
  obligatorio, fricción y una base de mails de menores; y a esta edad el mail casi no se mira. Lo que el invitado
  ve al confirmar es **en pantalla**: *"Listo, Ana — tu estrella ya está encendida"*; y su dispositivo lo recuerda
  (`localStorage`), así que si vuelve a entrar dice *"ya confirmaste"*.
- **Identificación: nombre + apellido alcanza.** La familia conoce la lista; si alguien confirma dos veces, se
  actualiza (se compara sin mayúsculas ni tildes) en vez de duplicar.
- **El mail que sí sirve es para el anfitrión:** un aviso por cada confirmación (*"Confirmó: Pérez, Ana · 20/12
  14:32 · total: 12"*). No necesita ningún dato del invitado. Si algún día se quiere recordatorio al invitado,
  se suma un **mail opcional** (no obligatorio) y queda en `TASK.md`.

### Arquitectura
- Carpeta nueva **`servidor/`** dentro de este repo (Node 22, **fuera de `src/`**, no entra al build de Vite).
- Acceso: **`https://galaxia-api.alejndrogcandia.online`** por **túnel propio** de Cloudflare (`xv-galaxia`) → servicio local en **puerto 5198** (libre; el 5199 es del dev de Vite), como **servicio systemd de usuario** (sin sudo, con `loginctl enable-linger tic`). `D-88`: no se toca el túnel compartido; `api.galaxia.orangetech.com.ar` está en otra cuenta de Cloudflare y un subdominio de dos niveles no tiene TLS.
- Datos: **`servidor/datos/rsvp.json`** y **`musica.json`** (escritura atómica: temporal + `rename`; copia diaria).
  Con ~150 invitados sobra JSON; cero dependencias de base. `servidor/datos/` va en `.gitignore`.
- Endpoints chicos:
  - `POST /api/rsvp` → guarda una confirmación; responde **sólo** `{ok, estrellas}` (total, nunca nombres).
  - `GET /api/cielo` → `{estrellas, temas}` para el mapa (§6).
  - `POST /api/musica` → guarda el tema elegido; responde `{ok, temas}`.
  - `GET /admin?llave=…` → **listado en HTML** (fecha · apellido y nombre · Sí/No · total) con botón **CSV** (`/admin/lista.csv?llave=…`).
    `llave` larga y aleatoria en variable del servicio (nunca en el repo), `X-Robots-Tag: noindex`.
- **Reglas de cuidado:** CORS sólo `https://galaxia.orangetech.com.ar` (+ `http://localhost:5199` en dev);
  freno por IP (10 envíos/min); campo trampa (honeypot) invisible; cuerpo ≤ 2 KB; validación de texto
  (2–40 letras, se normaliza a "Apellido, Nombre"); **si el mismo apellido+nombre confirma dos veces, se actualiza, no se duplica**.
- **Mail por confirmación (a definir si entra en `E0` o va aparte):** cada "Sí" (y los "No", si se quiere) dispara
  un mail al anfitrión: *"Confirmó: Pérez, Ana · 20/12 14:32 · total: 12"*. Sale por SMTP (casilla + contraseña de
  aplicación) con `nodemailer` en `servidor/`; si el mail falla, **la confirmación se guarda igual**.
  Necesita que el usuario pase la casilla y el token/contraseña de aplicación.
- **Rompe la regla "sin backend propio" (`D-06`/`D-46`)** → se anota decisión nueva (el usuario eligió su servidor).

## 6. El resultado final — "el cielo de Tiana" (cómo se ve lo que va pasando)

Los tres cuerpos que ya existen **quedan igual**; se suman **tres objetos nuevos** que **son la sección y su resultado**:

| Objeto | Sección | Qué se ve al mirar el mapa | Qué pasa al tocar |
|---|---|---|---|
| 🌕 **Luna** | **La cita** (cuándo y dónde) | — | abre La cita |
| 🪐 **Júpiter** | **El brillo** (cómo venir) | — | abre El brillo |
| 💍 **Saturno** | **Un detalle** (regalos) | — | abre Un detalle |
| ✨ **Constelación "Tu estrella"** | **Confirmación** | **una estrella por cada persona que confirmó**; la constelación se enciende y crece con cada "Sí" | abre la tarjeta para confirmar · muestra el total ("12 estrellas") |
| ☄️ **Cometa "La banda sonora"** | **Música de invitados** | la cola del cometa suma **una chispa por cada tema propuesto** | abre el buscador de música |
| 🌑 **Planeta "La memoria"** | **Cápsula de fotos** (⏸️ stand by) | cuando estén las fotos: **una luna chica por foto** orbitando el planeta | abre la cápsula |

- **El resultado final es el mapa**: cuantas más confirmaciones y más temas, más se enciende el cielo. No hay
  pantalla aparte: los objetos *son* la metadata viva, con su nombre y el número al lado (ej. *"Tu estrella · 12"*).
- **Privacidad (`D-42`/`D-44`) se mantiene:** el sitio muestra **sólo totales**, nunca nombres de invitados.
  Los nombres viven en el servidor, se ven en `/admin` y en el mail/CVS.
- **Los objetos nuevos son más chicos** y viven en la franja de abajo del mapa, con la etiqueta siempre legible en
  celular (el mapa no hace scroll; tres cuerpos grandes + tres objetos chicos con etiqueta). Si en el celular
  queda apretado, se agrupan en una **constelación-franja** clickeable que lleva a cada sección. Ajuste fino en `V1`.
- **Solo mirar** siempre: confirmar o proponer un tema es opcional; navegar el cielo no pide nada.

## 7. Los tramos (uno por commit, en este orden)

| # | Tramo | Qué entra | Terminado cuando | Estado |
|---|---|---|---|---|
| **D1** | Vestimenta libre | "Vengan como quieran" + "Tiana va de azul noche"; **sale la paleta** (`evento.ts` + `Universo.tsx`) | *Cómo venir* lo dice y no queda ninguna regla de dress code | ✅ hecho (`D-83`) |
| **A1** | Música de fondo | `ambiente.m4a` + desbloqueo en el tap + fade al terminar el video + botón de sonido + memoria | no suena nada antes del gesto; al terminar el video entra en loop; se apaga/prende | ✅ hecho (`D-84`) |
| **E0** | Backend propio | `servidor/` (rsvp, cielo, musica, admin+CSV), CORS, freno, honeypot, systemd, túnel; mail si hay casilla | un "Sí" con nombre llega, se ve en `/admin` y en CSV; repetido no duplica | ✅ publicado en `galaxia-api.alejndrogcandia.online` (`D-85`, `D-88`) · 🟡 falta la casilla SMTP |
| **E1** | Confirmación + estrella | tarjeta suave con "Solo mirar"; nombre + apellido + Sí/No; al enviar **se enciende una estrella**; se recuerda | confirmás, ves tu estrella encendida, al volver no pregunta | ✅ hecho (`D-86`) |
| **E2** | El cielo (contador) | `GET /api/cielo` → total de estrellas y temas; objeto clickeable en el mapa | el total se ve vivo sin exponer datos | ✅ hecho |
| **B1** | La banda sonora | buscador **iTunes dentro de la web** (preview 30 s, elegir tema) + `POST /api/musica` | el invitado encuentra, escucha y elige un tema sin salir del sitio | ✅ hecho (`D-87`) |
| **V1** | El cielo de Tiana (mapa) | los 3 objetos nuevos clickeables (constelación, cometa, planeta) + contadores | cada objeto lleva a su sección y se lee bien en celular | ✅ hecho (constelación + cometa; el planeta espera las fotos) |
| **D2** | Lugar real | `lugar`, `direccion`, `maps` de La Teresa Eventos + hora | *La cita* muestra el lugar y *Cómo llegar* abre Google Maps | ✅ lugar y dirección cargados; 🟡 falta hora, recepción, fecha y pin |
| **M0–M1** | Cápsula del tiempo | fotos → AVIF/WebP ≤80 KB sin EXIF → planeta "La memoria" | se abre la cápsula sin romper el peso | ⏸️ stand by |
| **Q4** | QA + datos finales | celular real, 4G, ahorro, reduced-motion, dirección confirmada | link listo para mandar | ⏳ |

**Orden sugerido:** D1 → A1 → E0 → E1 → E2 → B1 → V1 → D2 → M → Q4.

## 8. Lo que necesito del usuario para seguir

1. **OK para arrancar D1** (vestimenta) — es un tramo chico, 2 archivos.
2. ¿Va la sugerencia *"si les gusta la idea, elegante sport"* o sólo "vengan como quieran" + "Tiana va de azul noche"?
3. **Hora y recepción** del evento + **confirmar el pin** de La Teresa (¿es sobre Calle 237, Pilar Centro, o Del Viso?) y la fecha real.
4. **Para E0:** ✅ publicado con túnel propio (`D-88`) y **sin mail** (`D-89`): el listado se ve en `/admin?llave=…`.
5. **Música:** ¿arranco con iTunes Search (recomendada) o preferís que el buscador pregunte a Deezer vía nuestro servidor?

## 9. Reglas que no cambian

- Un tramo = un commit, `npm run build` verde, **sin push** hasta OK (1 push = 1 deploy de los 500/mes).
- Primera pantalla ≤ 600 KB · cápsula ≤ 1,8 MB diferida · un solo medio suena a la vez.
- Fotos de una menor: `noindex`, nombres neutros, sin EXIF/GPS.
- Cero datos de invitados en el repo · todo apagable desde `evento.ts`.
- `prefers-reduced-motion` y `saveData` no se rompen nunca.
- Decisiones nuevas que salen de acá: backend propio (`D-06`/`D-46`), música por iTunes Search, el cielo de Tiana (`D-42`/`D-44` se mantienen).
