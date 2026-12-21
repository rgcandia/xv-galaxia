> **2026-12-21 (último) · Panel de admin (`A1–A2`, `D-117`):** `/admin` responsivo (tarjetas en celular, tabla en compu), resumen y **un único Excel** `/admin/datos.xlsx` (hojas Invitados + Temas). Servicio `xv-galaxia-api` reiniciado. **V1 + U1 ✅** (vestimenta D-118, fugaces en secciones D-119 + fix física D-120). **Horario confirmado (D-121):** 21:00 hs, Tiana entra 22:30 hs. **Pendiente:** QA en teléfono real.

# AHORA · 2026-12-21 · último push `6fcd6ba`→`9f39a8d` (R0–R5: textos, bugs, atrás, accesibilidad, cabeceras/CSP). Backend reseteado y con timer de backup (`f8ed47f`, local).

> 🆕 **Cápsula del tiempo + `og.jpg` nuevo — ✅ en `main` (local)** · [`docs/plan-capsula-2026-12-21.md`](docs/plan-capsula-2026-12-21.md)
> - `C0`–`C3` (`1bafdd5`, `D-116`): fotos WebP del Drive (quedaron **9** tras sacar la 02 y deduplicar 05/09: ~360 KB), 6º destino **La memoria** en el mapa, carrusel scroll-snap (`Capsula.tsx` + `capsula.css`), flechas 44 px, contador `aria-live`, zoom con Esc, vuelta al mapa. Verificado con CDP a 390×844.
> - `C4`/`R6` (este commit): **`og.jpg` nuevo** con la foto grande (1200×630, 91,7 KB, recorte al centro con leve sesgo arriba). `R6` queda cerrado en su parte de `og`.
**C4 · arreglos del 21/12 (local):** fuera la foto 02 y la 09 repetida; el planeta de *La memoria* conserva el dorado al entrar (`memoria` en vez de `cometa`).
> - **Falta de `C4`:** años/pies por foto (los tiene que decir el usuario), originales mejores si existen, portada mobile 1080×1920. **Falta `H1`:** hora real (12:00 provisoria, `T-04`).
> - **Push:** pendiente (`cf6e925`, `1bafdd5`, este commit — 1 push = 1 deploy), cuando el usuario lo pida.

> Puerta de entrada. Si algo no está acá, no es el trabajo de hoy.
> Plan que manda: [`docs/guia-contenido-2026-11-21.md`](docs/guia-contenido-2026-11-21.md)

> 🆕 **Revisión 2026-12-21 · tramos `R0`…`R5` hechos en `main` (sin pushear)** · [`docs/plan-revision-2026-12-21.md`](docs/plan-revision-2026-12-21.md) · diagnóstico [`docs/revision-2026-12-21.md`](docs/revision-2026-12-21.md)
> - ✅ `R0` textos (`D-109`/`D-110`) · ✅ `R1` docs al día · ✅ `R2`+`R3` bugs visibles y atrás del navegador (`D-111`/`D-112`) · ✅ `R4` accesibilidad (`D-113`) · ✅ `R5` cabeceras, backup y datos de prueba (`D-114`). **Verificado con CDP a 390×844: 12 px mínimo, 0 cajas < 44 px, sin desborde, CSP OK contra `dist/`.**
> - ⏳ **Falta:** `R6` foto de Tiana (cuando llegue) · la hora real · decidir `Una noche en el cosmos` (`T-04`, depende de la hora) · confirmar el titular «Thian The GC» · **push** (con OK).
> - **Datos confirmados por el usuario:** pin de Maps ✅ · alias `Mimi.Maffin` / titular `Thian The GC` ✅ · vestimenta: Tiana va de azul noche **y** plateado.

> 🆕 **Cambios del 2026-12-21 — ✅ T1 + C1 + H1 hechos en `main`** · [`docs/plan-cambios-2026-12-21.md`](docs/plan-cambios-2026-12-21.md)
> - **T1 · Tipografía (`b8761b0`, `D-105`)**: **Cormorant Garamond self-host** (`public/fonts/` 2 woff2 variables, 75 KB) + `@font-face` + `preload` + `/fonts/*` inmutable. Hallazgo: antes **no se cargaba ninguna fuente** (títulos en Times New Roman). `--font-ui` queda `system-ui` (se saca `'Inter'` muerto). Cuerpos display ×1,2 medidos contra las métricas de Times (390×844, 360×640 y 1366×768 sin overflow). Página ~2,97 MB (tope 3 MB).
> - **C1 · Contenido (`319f6ed`, `D-106`/`D-107`)**: fecha **sábado 6 de febrero de 2027** (`evento.ts`, `og:description`, `datos-evento.md`) · vestimenta **Elegante sport**, *"Cualquier color, salvo azul noche y plateado. Tiana va de azul noche."*
> - **H1 · Horario (`118e0fb`, `D-108`)**: **12:00 hs** provisorio (recepción **11:30 hs**); el usuario dijo *"12 hs al mediodía, después lo cambiamos"*. Sigue `provisional: true`. **Falta:** el horario real, mirar la tipografía en celular real (Q4).

> 🆕 **Redacción + música + llave de `/admin` — ✅ publicados (2026-12-20, push `666a04b`→`43bc36e`, 1 deploy; commits `796058b` `R1`, `8067ba8` `M4`, `43bc36e` docs), aprobados por el usuario** ("hacé tu recomendación, incluso el C3; así lo veo directo en main"):
> - **R1** (`796058b`): `Vení como quieras` · `Qué me pongo` (título y destino del mapa) · `Recepción desde las 20:30 hs` · `Si querés hacerme un regalo` / `Tu presencia es el regalo. Si querés sumar algo más:` · `ya está en la lista.` · botón `Sumar` · el pie `Te espero para volar juntos.` pasa al eco de la confirmación **sólo si «Sí, voy»** · vestimenta **opción A** (se deja Júpiter, `D-101`).
> - **M4** (`8067ba8`): la música de fondo es **`Day One (Interstellar Theme)` 159,4–192,4 s** —respiración, **clímax 166–182**, cola—, loop de **33,0 s**, `public/media/ambiente3.m4a` (304 789 bytes, −17,7 LUFS, pico −1,5 dBFS, 72 kbps), se borra `ambiente2.m4a`; **4 recortes de prueba** en `public/media/prueba-c1…c4.m4a` (C1 piano · C2 primer clímax · C3 clímax fuerte · C4 entrada del órgano), **temporales**: el usuario escucha y confirma el tramo (`D-100`).
> - **Llave de `/admin` fácil** (`D-102`): ya no es el string aleatorio de 32 caracteres; es corta (palabra + año), en `servidor/datos/llave.txt` (fuera del repo). Ruta: `https://galaxia-api.alejndrogcandia.online/admin?llave=…` (local: `http://127.0.0.1:5198/admin?llave=…`); sin llave, 404.
> - **M5** (2026-12-20, mismo día, OK del usuario): la música pasó al **tema casi entero** — *Day One* **53–193 s**, loop de 140 s, `public/media/ambiente4.m4a` (1,15 MB, 64 kbps, −21,1 LUFS, pico −1,8 dBFS); se borraron `ambiente3.m4a` y los recortes `prueba-c*.m4a` (`D-103`). Página ~2,7 MB (tope 3 MB); el audio entra recién al terminar el video.
> - **Falta:** que el usuario escuche la música nueva en el celular real (Q4).

> 🆕 **Música: *Peace* (Jeremy Zuckerman) — ✅ aplicada y en `main`** (2026-12-20 21:32, `M6`, opción A aprobada: "apliquemos tu recomendación").
> *Peace* (Avatar: TLA – Book 3: Fire), tramo **141–347 s** = **206 s** con los tres clímax y el final, `public/media/ambiente5.m4a` (48 kbps, 1,28 MB, −19,7 LUFS, pico −1,5 dBFS), se borra `ambiente4.m4a`, `D-104`. Página ~2,95 MB (tope 3 MB). **Falta:** escucharlo en el celular real (Q4).
> Pedido: "me pidieron cambiar la música, poner de fondo Peace de Jeremy Zuckerman… armame un plan, verificalo".
> Plan: [`docs/plan-musica-peace-2026-12-20.md`](docs/plan-musica-peace-2026-12-20.md). Verificado: existe (*Avatar: The Last Airbender – Book 3: Fire*, track 37/38, 357 s), se bajó (`material/raw/audio/peace-oficial.webm`, 358 s) y **es la misma grabación que el adelanto de Apple Music** (correlación 1,00 en 149 s). Peso: la página hoy está en 2,80 MB y el tope es 3 MB → el audio nuevo tiene que quedar ≤ ~1,3 MB.
> Opciones medidas: **A (recomendada)** 141–347 s = 206 s a 48 kbps = 1,28 MB (los 3 clímax y el final; página ~2,98 MB) · B 106–347 s · C el tema completo 0–347 s (2,16 MB, página 3,6 MB) · D 266–347 s (0,67 MB). Tramo `M6`: `ambiente5.m4a`, `musica.ts`, `D-104`, bitácora, push (1 deploy).

> 🆕 **Favicon (opción A, estrella de 4 puntas dorada) — ✅ publicado** en el push del 2026-12-20 (`666a04b`): `public/favicon.svg` + `public/apple-touch-icon.png` 180×180 + `index.html`.
>
## Plan cifras + vuelta (2026-12-20) — ✅ publicado (`N1` `c13a01e`, `N2` `39046b3`, `V1` `6586a78`, push `e6a76df`→`16796b4`)

Pedido: (1) que **no aparezca el número** de canciones ni de invitados en ningún lado (sólo en `/admin`); (2) el
**planeta y la constelación nueva**, al volver, "se acomodan y hacen un movimiento raro".
Plan: [`docs/plan-cifras-y-vuelta-2026-12-20.md`](docs/plan-cifras-y-vuelta-2026-12-20.md).
Propone: **N1** sacar los 4 números visibles (mapa, confirmación, música) · **N2** la API pública devuelve sólo
el tope de luces (9/10) · **V0** medir la vuelta con CDP · **V1** arreglar los 3 desfases encontrados en el código
(puntos del asterismo 3 px fijos vs caja 172 px → pop de escala; `derivar` mueve el rincón ±10 px; rincón
duplicado en CSS y `rincon.ts`). **Publicado** en el push del 2026-12-20 (`e6a76df`→`16796b4`, 1 deploy). **Falta:** verlo en celular real (Q4).

## Plan de música + texto del DJ (2026-12-20) — ✅ publicado (`T1` en `c13a01e`, `M3` `D-99`, push `e6a76df`→`16796b4`) · falta que el usuario escuche

Plan: [`docs/plan-musica-2026-12-20.md`](docs/plan-musica-2026-12-20.md). `T1` (texto: "Elegí un tema para
escuchar en el cumple") y `M3` (tema con órgano de Interstellar, loop limpio, 64–96 kbps; OK para bajar las
pistas oficiales con yt-dlp). Antes de reemplazar: 2 recortes de prueba para escuchar.

Pedido: la música que quedó "sólo tiene piano, no parece la de Interstellar" y se oye "un ruido como de radio
vieja"; y el texto "¿Qué tema pasaría el DJ?" está mal. Plan: [`docs/plan-musica-2026-12-20.md`](docs/plan-musica-2026-12-20.md).
Propone: **T1** el texto (**"Elegí un tema para escuchar en el cumple"**) y **M3** el tema con **órgano** de
*Interstellar* (*Where We're Going* / *Day One* / *S.T.A.Y.*) en loop limpio (sin crossfade de dos pasajes, que
es el sospechoso del "ruido") y AAC 64–96 kbps. Antes de reemplazar: 2 recortes de prueba para escuchar.
**Publicado** en el push del 2026-12-20 (`e6a76df`→`16796b4`, 1 deploy): `ambiente2.m4a` = 406 119 bytes en producción. **Falta:** que el usuario lo escuche; si no reconoce el tema, la alternativa es *Day One* 146–190 s.

## Plan de ajustes (2026-12-20) — ✅ cerrado y publicado (push `87f00f2`→`e6a76df`, 1 deploy)

Pedido: (1) la constelación de "Tu estrella" al tocar se va muy arriba y no se ve bien; (2) cambiar la música de fondo.
Aprobado por el usuario: **música = opción B (Interstellar, Zimmer)** y *"arranca"*.
Plan: [`docs/plan-ajustes-2026-12-20.md`](docs/plan-ajustes-2026-12-20.md).
Tramos: ~~C1~~ ✅ (rincón propio de la constelación, 9 de 9 estrellas visibles, `D-96`) → ~~C2~~ ✅ (formulario a prueba de
teclado, `D-97`) → ~~M1~~ ✅ (música nueva: *Cornfield Chase* de Interstellar, loop de 46,5 s y 283 KB en `ambiente.m4a`, `D-98`) → **M2** opcional (loop sin corte, sólo si en el celular se escucha el salto).
**Publicado** en `https://galaxia.orangetech.com.ar` (push `87f00f2`→`e6a76df`, 4 commits, **1 deploy**, verificado en
producción: bundle `index-B2r5I8DJ.js` con `--alto-vista`, `interactive-widget=resizes-content` en el HTML y
`/media/ambiente.m4a` de 289 552 bytes = *Cornfield Chase*). **Falta:** verlo en celular real (Q4) y, sólo si se
escucha el salto del loop, hacer M2.

## Plan nuevo (2026-12-20) — ✅ construido y publicado (push 2026-12-20) · faltan hora/fecha, pin y QA en celular real

Decidido por el usuario: **vestimenta libre** ("vengan como quieran" + "Tiana va de azul noche", fuera la paleta),
**lugar: La Teresa Eventos, Calle 237, B1629 Pilar Centro** (✅ ficha de Google Maps y pin ✅; falta la hora real), **música de fondo** (entra al terminar el video, con botón de sonido), **cápsula del tiempo**
(⏸️ stand by, faltan fotos), **canción de invitados**: buscador **dentro de la web** con **iTunes Search**
(gratis, sin registro, preview de 30 s — Spotify descartado: exige token y cuenta), **confirmación con nombre y
apellido sobre el servidor propio** (`servidor/`, API `api.galaxia.orangetech.com.ar`, listado `/admin` + CSV +
mail por confirmación), **cada confirmación enciende una estrella** (solo totales, nunca nombres) y **el cielo
de Tiana**: constelación (confirmación) · cometa (música) · planeta (fotos), clickeables hacia su sección.
Tramos: ~~D1~~ ✅ → ~~A1~~ ✅ → ~~E0~~ 🟡 código listo (falta publicar: túnel + casilla) → ~~E1~~ ✅ → ~~E2~~ ✅ → ~~B1~~ ✅ → ~~V1~~ ✅ → ~~D2~~ ✅ → M (⏸️ stand by, faltan fotos) → **Q4** (QA en celular real).
**Hecho hoy (8 commits en `main`, ya publicados en el push del 2026-12-20):** vestimenta libre (`D-83`) · música de fondo `ambiente.m4a` 254 KB con fundido y botón (`D-84`) · servidor propio de confirmación + `/admin` + CSV + mail SMTP mínimo (`D-85`) · "Tu estrella": Nombre + Apellido + Sí/No, sin teléfono ni mail (`D-86`) · buscador de música con iTunes dentro de la web, preview 30 s (`D-87`) · **el cielo de Tiana**: constelación (una estrella por confirmación) + cometa (una chispa por tema) · lugar real La Teresa Eventos.
**API publicada:** `https://galaxia-api.alejndrogcandia.online` → `127.0.0.1:5198`, por **túnel propio** (`xv-galaxia`) y `systemd --user` (`xv-galaxia-api` + `xv-galaxia-tunel`, con linger activo; `D-88`). `api.galaxia.orangetech.com.ar` quedó descartado (otra cuenta de Cloudflare; subdominio de dos niveles sin TLS).
**Para cerrar:** (1) ~~casilla SMTP~~ **no se manda mail** (`D-89`: el listado se ve en `/admin?llave=…`); (2) hora, recepción, fecha y pin del lugar; (3) ver en celular real (Q4); (4) ~~push con OK~~ ✅ (push del 2026-12-20).
Detalle y preguntas abiertas: [`docs/plan-cambios-2026-12-20.md`](docs/plan-cambios-2026-12-20.md).

## Plan de arreglos del cielo (2026-12-20, ✅ aprobado) — ✅ cerrado y publicado (push 2026-12-20)

Después de mirarlo en el celular el usuario reportó bugs; se verificaron con Chromium headless (CDP) y se escribió
[`docs/plan-arreglos-2026-12-20.md`](docs/plan-arreglos-2026-12-20.md) (v2). **Aprobado y ejecutado en commits locales; publicado en el push del 2026-12-20.** Decidido: la **música de fondo se queda** (`D-91`) y **V2 = opción A** (`D-94`).
Confirmado: (1) **la sección ¿Venís? no deja escribir el nombre** — colisión de clase `.estrella` (portada.css, estrella de carga de 11 px) con el contenedor de `Confirmacion`; (2) **música de fondo resucita** tras apagarla con un adelanto sonando (closure viejo en `Musica`) y **"Saltar" no desbloquea el audio** (iOS); (3) **temas acumulables** por dispositivo; (4) la **constelación se ve como un círculo negro con puntitos**.
Barrido de toda la invitación (360×640, 390×844, 1366×768): **sólo el formulario de confirmación está roto**; mapa, portada y las otras 4 secciones entran sin scroll.
Tramos: ~~FIX-1~~ ✅ (confirmación visible: inputs de 300 px, eco completo, 360×640 y 390×844) → ~~FIX-2~~ ✅ → ~~FIX-3~~ ✅ → ~~FIX-4~~ ✅ → ~~V2~~ ✅ → ~~FIX-5~~ ✅ (una confirmación por dispositivo, `D-95`). **Tanda cerrada (6 commits) y publicada en el push del 2026-12-20.**

## Dónde estamos

**Fase:** `F3` (el universo) cerrada + `F6-a` (desktop) v1 + **el viaje reescrito** (`S7`, `S8`).
**Dominio:** **`galaxia.orangetech.com.ar`** (el viejo `xv-galaxia.` ya no resuelve).
**Estado:** **cerrado y en producción** (13 commits, `3ec60c2..` + el push del 2026-12-20, `87f00f2`→`e6a76df`). El planeta
**vuela** al rincón y **vuelve** sin parpadeo (`S24`: el traspaso del aterrizaje se hace en un solo
cuadro con `flushSync`, `D-78`), el final del video **se apaga en negro dejando encendido el núcleo de
la galaxia** (`S28`, `D-81`) y la portada ya tiene su jerarquía definitiva: `Mis 15` de kicker en
champagne, **"Una noche en el cosmos"** de título, `Tiana` de firma, con scrim detrás y una sola señal
abajo del CTA (la barrita que titila, `S30`/`S31`, `D-82`).

### Recién hecho: el final del video y el título (`S25` → `S26`/`S28` · `S29`)
El velo final es **oscuro y con un agujero** en el punto de luz de la galaxia: la luz queda encendida y
sigue encendida del otro lado, así que la transición no se lee como corte (`D-81`). El título pasó a ser
la frase **"Una noche en el cosmos"**, con `Mis 15` de kicker arriba y `Tiana` de firma.
La portada ganó peso sin recuperar la caja: kicker en champagne, scrim detrás del bloque de arriba y abajo del
CTA una sola señal: la barrita que titila (`S30`/`S31`, `D-82`).
**Pendiente al arrancar la próxima:** mirar todo en **celular real** (S22–S24 eran de celular). La **música con botón** ya está hecha y publicada (ver el plan de ajustes de arriba, `D-98`).

### Antes: el final del video (`S25` → corregido en `S26`)
Al llegar al corte **no se pausa** el video: sube a 2,2× **mientras se apaga** hasta `brightness(0.35)`,
y una capa **oscura** opaca le pasa por encima en 0,8 s. Recién ahí se suelta el video, se monta el mapa
debajo y el velo —del mismo negro que el cielo— se va en 0,8 s: el mapa no aparece, se ilumina. Se fue el "cuadro
congelado" **y** el fogonazo blanco (`D-79` → `D-80`). Corte a 9,9 s. **Falta mirarlo en localhost.**

### Cerrado: el parpadeo al aterrizar (`S22`–`S24`)
El planeta parpadeaba al terminar de acomodarse. No era la geometría (cierra exacta) ni la
rasterización: **era un cuadro intermedio de React**. `posar()` soltaba la animación y los estilos en
línea antes de pedir el cambio de clases, y ese `setState` viene de una promesa → React lo agenda para
otra tarea → en el medio se pinta un cuadro con el cuerpo `position: fixed` sin `left/top/width` y sin
transformación. Ahora `flushSync` hornea las clases primero y recién después se suelta lo imperativo
(`D-78`). **Falta confirmar en el celular.**

## Quién manda en la escena (pedido de la cumpleañera, `D-36`)

| Cuerpo | Rol | Sección |
|---|---|---|
| 🌕 **Luna** | protagonista (3× los demás, halo que late, textura real + terminador) | **La cita** |
| 🪐 **Júpiter** | secundario (textura real, bandas + mancha) | **El brillo** |
| 💍 **Saturno** | secundario (anillo ya en su lugar: `D-53`) | **Un detalle** |
| ☀️ ♀️ | **afuera**: el Sol y Venus salieron del plano y de la precarga (−83 KB) | — |

## Lo que se cerró hoy

1. **Dominio** `galaxia.` en `og:*` y `canonical` (`I1`).
2. **Portada**: tres estrellas en ola, **sin barra y sin botón** — la señal es el movimiento (`D-37`, `D-54`, `D-58`).
3. **Video completo** (10 s) y **aterrizaje** que funde con el universo.
4. **Nada que parezca un botón**: CTA y nav sin caja (`V1`, `V2`).
5. **Movimiento devuelto**: el `*{animation-duration:0.001ms!important}` de `global.css` congelaba la invitación entera en equipos con animaciones del sistema apagadas (`D-56`).
6. **Desktop**: sky a pantalla completa, cuerpos en columna de 440 px, y el video warp tratado como **portal vertical** con bordes fundidos (`D-48`, `D-57`).

## El tramo abierto: el viaje (`S7` + `S8`)

Lo que estaba roto y por qué se leía como **scroll** — tres causas, no una:

1. `.universo` entraba con `aparecer`, que sube **14 px** la pantalla entera con el texto quieto.
2. El zoom terminaba en un tamaño distinto del que arrancaba el aterrizaje
   (3840 px → 1358 px en desktop; y **1280 → 1358 con movimiento reducido**: crecía). Ese salto es el corte.
3. El planeta del rincón era **otro objeto** (foto recortada en un círculo), no el cuerpo que tocaste.

Ahora hay **un solo cuerpo**, medido en píxeles en los dos extremos (`src/lib/rincon.ts`), que sale de
donde está, hace un arco y se acomoda arriba a la derecha; el cielo se apaga y la sección se enciende
debajo. Saturno, de paso, **conserva el anillo** al aterrizar.

## Cerrado: el anillo de Saturno (`S11`–`S21`)

Costó cinco tramos y el aprendizaje quedó en `D-67`/`D-72`/`D-73`/`D-74`/`D-75`/`D-76`: dos copias
semitransparentes del anillo que se tocan **siempre** dejan juntura (clara con `clip-path`, oscura con
máscaras). La solución es una sola copia entera detrás del planeta + su mitad de adelante dibujada
dentro de la cara y recortada por ella. **Se ve bien, no tocar.**

## Próximo tramo (a definir con el usuario): el contenido de las secciones

Pedido: **sin chips ni tarjetas** — el contenido va directo sobre el espacio. Cada planeta con su
propia forma de mostrar y su propia animación (satélite orbitando, tránsito, etc.).
Pendiente: elegir el lenguaje de cada sección antes de escribir código.

## El tramo abierto: el viaje, suave y de ida y vuelta (`S9`)

Lo que cambió después de verlo el usuario:

1. **La curva.** Eran dos tramos de easing pegados en la mitad y en el empalme la velocidad saltaba
   **2,4×** — de ahí la sensación de brusco. Ahora se muestrea **una** curva continua
   (`smootherstep`, 15 fotogramas con easing lineal): sale suave, viaja, se posa.
   El número es **uno**: `DUR_VUELO` en `Mapa.tsx` (1600 ms · 1000 con movimiento reducido).
2. **La vuelta.** El destino del regreso no existe hasta que el mapa está montado, así que se anima
   **en el mapa**: al tocar "Universo" la sección se apaga, queda el planeta solo sobre `#03040a`, y
   el mapa monta con un **velo del mismo negro**; antes del primer pintado se mide el lugar real del
   cuerpo y se lo trae por **el mismo arco**. El pasaje no corta: es un apagón y el planeta volviendo.

Los tres números que se pueden mover: **duración** (`DUR_VUELO`), **arco** (11 % del recorrido, tope
90 px) y **tamaño del destino** (`min(58vw, 460px)` en `.universo .planeta-fondo` ⇄ `medirRincon()`).

## Lo que sigue (en orden de pedido)

- [ ] **Ver el vuelo y la vuelta en localhost** y ajustar (`DUR_VUELO`, arco, tamaño del destino).
- [ ] **El anillo de Saturno, animado** (`T-ring`): sombra del anillo sobre la cara + brillo que recorre la banda.
- [ ] **La Luna tiene el terminador muerto**: hay dos `.luna .astro::after` y la segunda pisa a la primera.
      Es un bug viejo, no de este tramo. ¿Se arregla? (cambia el look de la protagonista).
- [ ] **Cambios nuevos del usuario** (llegan después de verlo en el celular).
- [ ] **Video 16:9**: es la solución de raíz para desktop. Mismo prompt, nuevo encuadre.
- [ ] **Confirmación = estrella** (`E0`–`E2`): falta **una** decisión — Apps Script + Sheet (recomendado, $0) o tablita en el server propio.
- [ ] ⏸️ **"La memoria"** (`M0`–`M3`): fotos + videos + cápsula de audio. En pausa hasta definir el cómo (`§5` de la guía).
- [ ] **Datos reales del evento**: hora/lugar, Maps, dress code. Fecha `2/2/2027` sigue **provisional**.

## Reglas que no cambian

- Un tramo = un commit · `npm run build` verde antes de commitear.
- 🔒 **No se pushea sin OK** (cada push = 1 deploy de los 500 del plan free).
- Cero datos de invitados en el repo · nombres solo en la planilla privada.
