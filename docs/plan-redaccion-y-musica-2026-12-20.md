# Plan · Redacción de todas las secciones + la música de Interstellar (2026-12-20)

> **Estado:** ✅ **aplicado** (2026-12-20, OK del usuario: "hacé tu recomendación, incluso el C3; así lo veo directo en main"):
> `R1` `796058b` (redacción + vestimenta opción A, `D-101`) · `M4` `8067ba8` (loop `ambiente3.m4a` + recortes `prueba-c1…c4`, `D-100`).
> Falta que el usuario escuche los recortes y confirme el tramo; los `prueba-c*.m4a` se borran al cerrar `M4`.
> Pedido (2026-12-20, 19:39): (1) la música de fondo "no es la que yo quería, creo que nos confundimos";
> *Interstellar* "así se llama el tema, la de la película"; "la parte más interesante es el estribillo";
> (2) en el planeta de vestimenta "Vengan como quieras" está mal redactado, preguntar si esa sección es
> necesaria (es muy corta), y **revisar la redacción de todas las secciones**.

---

## Parte 1 · Redacción (tramo `R1`)

### Inventario completo de lo que hoy se lee en pantalla

| Dónde | Texto actual |
|---|---|
| **Portada** | `Mis 15` · `Una noche en el cosmos` · `Tiana` · `Preparando el viaje` · `Iniciar viaje` · `Saltar` · botón `Música` · `og:description`: "Una noche en el cosmos · 2 de febrero de 2027. Acompáñame a cruzar la galaxia." |
| **Mapa** | `Mi universo` / `Elegí un destino` · destinos: `La cita` · `El brillo` · `Un detalle` · `Tu estrella` · `La banda sonora` |
| **La cita** (Luna) | eyebrow `Núcleo` · título `Cuándo y dónde` · `2 de febrero` / `2027` / `21:00 hs` / `Recepción a las 20:30` · `La Teresa Eventos` / `Calle 237, B1629 Pilar Centro` / `Cómo llegar` |
| **Vestimenta** (Júpiter) | eyebrow `Órbita` · título `Cómo venir` · `Vengan como quieras` · `Tiana va de azul noche.` |
| **Un detalle** (Saturno) | eyebrow `Señal` · título `Un mensaje al universo` · `Tu presencia es el regalo. Si además querés dejarme algo:` · alias `Mimi.Maffin` · `Copiar alias` / `Copiado ✓` · `a nombre de Thian The GC` · pie `Te espero para volar juntos.` |
| **La banda sonora** (cometa) | eyebrow `Banda sonora` · título `Elegí un tema para escuchar en el cumple` · `Buscá la canción, escuchá un pedacito y sumala. Una por persona.` · `Tema o artista` · `Ej.: Coldplay` · `Buscando…` · `No encontramos ese tema. Probá con artista y canción.` · botón `Elegir` · eco: `{tema}` / `{artista} — la sumamos a la lista.` / `Cambiar tema` |
| **Tu estrella** (constelación) | eyebrow `Tu estrella` · título `¿Venís?` · `Dejá tu nombre y apellido. Cada persona que confirma enciende una estrella.` · `Nombre` / `Apellido` · `Sí, voy` / `No puedo` · errores: `Escribí tu nombre y tu apellido (al menos 2 letras cada uno).` / `No se pudo enviar. Revisá la conexión y probá de nuevo.` · eco: `Listo, {nombre}.` / `Tu estrella ya está encendida.` / `Gracias por avisar.` / `{nombre} {apellido} · Sí, voy` / `Cambiar respuesta` |
| **Errores de música** | `No se pudo buscar. Revisá la conexión y probá de nuevo.` · `No se pudo escuchar el adelanto. Probá de nuevo.` · `No se pudo guardar tu tema. Probá de nuevo en un rato.` |

**Voz del sitio:** voseo singular en todo (`Elegí`, `Buscá`, `Dejá`, `Probá`, `vení`) y Tiana hablando en
primera persona en tres lugares (`dejarme algo`, `Te espero`, `Acompáñame`). Todo lo demás es coherente.

### Lo que está mal (para `R1`)

| # | Sección | Hoy | Propuesta | Por qué |
|---|---|---|---|---|
| **R1-a** | Vestimenta · `orbita.estilo` | `Vengan como quieras` | **`Vení como quieras`** | Mezcla plural (`vengan`) con singular (`quieras`). En voseo, a una persona: *vení como quieras* (o a varias: *vengan como quieran*). El sitio entero habla de vos → singular. |
| **R1-b** | Vestimenta · `orbita.titulo` | `Cómo venir` | **`Qué me pongo`** | "Cómo venir" se lee como *cómo llegar* (y esa sección ya tiene su `Cómo llegar`). `Qué me pongo` dice de qué habla. |
| **R1-c** | Vestimenta · `orbita.nav` (mapa) | `El brillo` | **`Qué me pongo`** *(opcional)* | Los otros destinos se entienden solos (`La cita`, `Un detalle`, `Tu estrella`, `La banda sonora`); `El brillo` no sugiere ropa. El eyebrow `Órbita` queda. |
| **R1-d** | La cita · `nucleo.hora` / `recepcion` | `21:00 hs` / `Recepción a las 20:30` | **`21:00 hs`** / **`Recepción desde las 20:30 hs`** | Uno dice `hs` y el otro no; y "a las" con dos horarios seguidos se lee raro. *(Los dos horarios son provisionales igual.)* |
| **R1-e** | Regalos · `senal.titulo` | `Un mensaje al universo` | **`Si querés hacerme un regalo`** | Hoy el título es poético pero no dice que son **regalos**: el invitado entra y se encuentra un alias sin contexto. |
| **R1-f** | Regalos · `senal.texto` | `Tu presencia es el regalo. Si además querés dejarme algo:` | **`Tu presencia es el regalo. Si querés sumar algo más:`** | Si el título ya dice "regalo", repetir "regalo"/"dejarme algo" suena a trabado. |
| **R1-g** | Regalos · `pie` | `Te espero para volar juntos.` | **Sacarlo de ahí** | Es una frase de cierre y hoy aparece **solo** al final de regalos (una sección cualquiera). Si se quiere un cierre, va en el eco de la confirmación; si no, se va. |
| **R1-h** | Música · `musica.gracias` | `la sumamos a la lista.` | **`ya está en la lista.`** | El eco lee `Coldplay — la sumamos a la lista.`: "la" no tiene sujeto claro. `Coldplay — ya está en la lista.` se entiende solo. |
| **R1-i** | Música · botón | `Elegir` | **`Sumar`** *(opcional)* | El texto de arriba dice "sumala"; el botón dice "elegir". Con `Sumar` el paso es obvio. |
| **R1-j** | Música · `musica.titulo` | `Elegí un tema para escuchar en el cumple` | *(queda igual)*; variante: `…para que suene en el cumple` | El pedido del usuario ya se cumplió. La variante es sólo si quiere decir que el tema se **pone** en el cumple, no que se escucha. |

Sin cambios: portada, mapa (salvo R1-c), **Tu estrella** (está bien y el voseo es consistente), errores del
sistema, `La cita` salvo R1-d. `Tiana va de azul noche.` queda tal cual.

### ¿La sección de vestimenta es necesaria? (decide el usuario)

| Opción | Qué implica | Archivos | Veredicto |
|---|---|---|---|
| **A · dejarla y arreglar el texto** ✅ *(elegida)* | `Vení como quieras` + `Tiana va de azul noche.` Son dos líneas, pero es un *destino* más del mapa (Júpiter) y se lee en 3 segundos. Se puede estirar una línea más: p. ej. `No hace falta nada especial.` | `evento.ts` | ✅ **Recomendada**: es el cambio más chico y no toca el mapa que recién se acomodó (`V1`). |
| **B · fusionarla en "La cita"** ❌ | Se va el planeta Júpiter del mapa (quedan 4 destinos), se borra la vista `vestimenta` y en la tarjeta de `La cita` va una línea: `Vestimenta: vení como quieras · Tiana va de azul noche`. | `evento.ts`, `Mapa.tsx`, `Universo.tsx`, `mapa.css` (reacomodar las posiciones de los 4 cuerpos en mobile y desktop), `universo.css` | ⚠️ Más trabajo y **se mueve la geometría del mapa** (lo que se acaba de arreglar en `V1`). Sólo si molesta que la sección sea corta. |
| **C · sacarla y nada más** ❌ | Se borra la vista y el planeta; no se dice nada de vestimenta. | igual que B | ❌ Se pierde el guiño `Tiana va de azul noche`. |

---

## Parte 2 · La música (tramo `M4`)

### Diagnóstico: por qué "no es la que yo quería"

El loop que está en producción (`M3`, *Where We're Going* 138–182 s) es un **colchón de órgano sostenido**
—acordes largos, sin melodía—: suena a "ambiente espacial", pero no es **el tema** que la gente reconoce como
*Interstellar*. Nos confundimos: elegimos por "tiene órgano" y no por "es el tema".

La pista que se llama literalmente **"Interstellar Theme"** es la 4 del soundtrack oficial:
**`Day One (Interstellar Theme)`** — Hans Zimmer, 199 s (WaterTower Music; iTunes la lista con ese nombre
exacto). Ya está cruda en `material/raw/audio/day-one-oficial.webm` (3,5 MB), descargada ayer.
El video más conocido de YouTube (*"Interstellar Main Theme – Extra Extended"*, 12:56) es en realidad un
montaje de *Day One* + *Where We're Going* repetido (~376 s por vuelta), no una pista oficial: por eso no
conviene usarlo como fuente.

### Mapa medido de `Day One (Interstellar Theme)` (199 s)

| Tramo | Qué hay | Nivel (RMS) |
|---|---|---|
| 0–50 s | piano suave, es el **tema** solo, sin orquesta | −52 → −34 dB |
| 50–110 s | entran cuerdas y órgano, el tema crece | −36 → −24 dB |
| 110–150 s | órgano lleno, sostenido (sin ataques: legato) | −28 → −24 dB |
| **152–158 s** | **primer clímax** | **−20 dB** |
| 160–166 s | respiro | −27 dB |
| **166–182 s** | **clímax más fuerte (el "estribillo" del tema)** — pico −15 dB en 176–180 s | **−22 → −15 dB** |
| 182–193 s | cola que se apaga | −23 → −30 dB |
| 193–199 s | silencio | −55 dB → −95 dB |

### Propuesta: que el oído del usuario elija (no adivinar otra vez)

**`M4-a` (prueba, sin tocar el sitio)** — generar **4 recortes de 18 s** con fade (wav/m4a livianos) y
dejarlos en `public/media/prueba-*.m4a` (temporales, se borran al cerrar `M4`), para escucharlos desde el
celular (dev 5199 o túnel):

| Recorte | Tramo | Qué se escucha |
|---|---|---|
| **C1** | 12–45 s | el tema solo, piano (por si "el estribillo" es la melodía tranquila del principio) |
| **C2** | 150–170 s | primer clímax del órgano |
| **C3** | 166–188 s | el clímax más fuerte, con cola (candidato principal) |
| **C4** | 108–144 s | la entrada del órgano, sostenida |

El usuario dice cuál (o marca los segundos exactos) y recién ahí se hace el loop.

**`M4-b` (definitivo)** — con el tramo elegido:
- loop de **~40–44 s** con `afade` de 1 s en cada punta (sin crossfade, como `M3`: el crossfade fue el
  "ruido de radio vieja"), normalizado a ≈ −18 LUFS, pico ≤ −1,5 dBFS;
- AAC-LC **mono 44,1 kHz 72 kbps**, `-movflags +faststart` → ≈ 400 KB;
- archivo **`public/media/ambiente3.m4a`** (nombre nuevo = saltea la caché de 7 días de `ambiente2.m4a`),
  se borra `ambiente2.m4a`, `SRC` en `src/lib/musica.ts` pasa a `/media/ambiente3.m4a`;
- `D-100` en `docs/decisiones.md` (reemplaza `D-99`), bitácora, planes.

**Plan B** (si *Day One* tampoco es lo que el usuario tiene en la cabeza): *Mountains* (219 s, el ostinato
de órgano con tic-tac) o *S.T.A.Y.* (383 s). Se pide el nombre y se hace el mismo `M4-a`.

### Archivos que toca cada tramo

| Tramo | Archivos | Tamaño |
|---|---|---|
| `R1` | `src/evento.ts` (textos), `src/components/Universo.tsx` (sólo el `pie` si se saca), `docs/decisiones.md` (D-83 al día), bitácora | ~4 archivos |
| `M4-a` | `public/media/prueba-*.m4a` (temporales) + script de recorte en `/tmp` | ~0 código |
| `M4-b` | `public/media/ambiente3.m4a` (nuevo), `src/lib/musica.ts` (1 línea), borrar `ambiente2.m4a`, decisiones (D-100), bitácora | ~4 archivos |

**No entra:** tocar la geometría del mapa (opción B de vestimenta), cambiar fotos/lugar/horarios, ni
nada de `TASK.md`.
