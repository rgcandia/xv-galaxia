# Plan · La música de fondo (el tema de Interstellar) + el texto del DJ · 2026-12-20

> **Estado:** 🔁 **reemplazado por `M4`** (`D-100`, 2026-12-20): la música de fondo es ahora *Day One (Interstellar Theme)* 159,4–192,4 s (`ambiente3.m4a`, 33 s, 305 KB). Lo de abajo queda como historia: se publicó en el push `e6a76df`→`16796b4`: `T1` `c13a01e`, `M3` (Where We're Going 138–182 s, 44 s, 72 kbps, 406 KB, `D-99`). Verificado en producción: `/media/ambiente2.m4a` 406 119 bytes. Falta que el usuario lo escuche.
> **Fecha:** 2026-12-20
> **Manda / lo reemplaza:** corrige `M1` de [`plan-ajustes-2026-12-20.md`](plan-ajustes-2026-12-20.md) y el texto `B1` de [`plan-cambios-2026-12-20.md`](plan-cambios-2026-12-20.md). Las decisiones nuevas van a [`decisiones.md`](decisiones.md).

---

## 1. Lo que dijo el usuario

> "la música que pusiste ¿es de la película Interstellar? sólo escucho el piano pero no parece esa. Y tiene un ruido como de radio vieja, de fondo."
>
> "el texto que 'tema pasaría el DJ' está mal, podría decir 'elegí un tema para escuchar en el cumple' o algo así."
>
> "yo decía la música de Interstellar de la película. ¿O cuál me recomendás? Armame un plan, no hagas nada, sólo armame el plan."

---

## 2. Diagnóstico de lo que suena hoy (`M1`, `D-98`)

### 2.1 "Sólo escucho el piano y no parece esa" — ✅ cierto

La pista que se puso es ***Cornfield Chase*** (pista 2 del disco oficial, WaterTower Music), tramo **54,50 → 101,02 s**: es el **ostinato de piano con cuerdas** (la escena del drone en el maizal). Es un tema querido, pero **no es "el tema de Interstellar"** que la gente reconoce.

"El tema de Interstellar" — el que se tararea y el que se escucha en los tráilers/covers — es la **melodía de órgano** (la que sube de a poco, con el gran órgano de la iglesia). En el disco oficial está en **otras pistas**, no en *Cornfield Chase*:

| Pista del disco | N.º | Qué tiene |
|---|---|---|
| ***Day One*** | 4 | el órgano y las cuerdas: el tema "principal" en su forma tranquila y luminosa |
| ***Mountains*** | 8 | el órgano con el **tic-tac** del reloj (la escena del planeta de Mann): más tenso |
| ***S.T.A.Y.*** | 15 | empieza con piano solo y crece hasta el órgano y las cuerdas: el más emotivo |
| ***Where We're Going*** | 16 | el órgano grande, épico (final / créditos): el más "Interstellar" de todos |

*(Los títulos son los del disco; al armar el corte confirmo cuál tramo tiene la melodía reconocible y te dejo escuchar 2 recortes antes de reemplazar nada.)*

### 2.2 "Un ruido como de radio vieja, de fondo" — dos causas probables (medidas)

No puedo escuchar el archivo, pero lo medí y las dos cosas que suenan así son:

1. **El empalme del loop.** Para que diera la vuelta sin corte se hizo un **crossfade de 2 s** que **mezcla dos pasajes distintos a la vez**: el clímax del tema (101,02 → 103,02 s, a **−14 dB**) con el arranque (54,50 → 56,50 s, a **−18 dB**). Dos músicas diferentes superpuestas suenan a **interferencia / radio mal sintonizada** (batido) y repiten **cada 46,5 s**, siempre en el mismo lugar. Es el sospechoso principal.
2. **El peso del archivo.** AAC-LC **mono, 48 kbps, 44,1 kHz**. Al comparar el m4a con el original: el **residuo de codificación mide −39 dB** (SNR 21 dB) y es más audible en los pasajes suaves (el piano del arranque). A 48 kbps suena "a radio" (chato y con siseo).
3. **La fuente está limpia:** en el tramo silencioso del original (0,2–3 s) los agudos (>6 kHz) miden **−83 dB**, y el m4a **no agrega** agudos (HP 6 kHz: −52,8 dB contra −51,7 dB del original). No es ruido de la pista original ni de la descarga.

Además el loop no tiene fade de entrada/salida: entra y sale de golpe (el "saltito" del cambio de volumen también colabora a la sensación de radio).

---

## 3. Propuesta — dos tramos

### T1 · El texto del DJ → "un tema para el cumple" — 2 archivos, ~6 líneas

En `src/evento.ts` (sección `musica`):

| Dónde | Hoy | Queda |
|---|---|---|
| `titulo` | `'¿Qué tema pasaría el DJ?'` | **`'Elegí un tema para escuchar en el cumple'`** |
| `texto` | `'Buscá la canción, escuchá un pedacito y elegila. Una por persona.'` | `'Buscá la canción, escuchá un pedacito y sumala. Una por persona.'` |
| `gracias` | `'ya viaja para el DJ.'` | `'la sumamos a la lista.'` |
| contador | `'1 tema propuesto'` / `'N temas propuestos'` | `'1 tema elegido'` / `'N temas elegidos'` (en `Musica.tsx`) |

- **También** se saca la palabra "DJ" de los comentarios (`evento.ts` y `Musica.tsx`).
- **No cambia** `nav`/`eyebrow` ("La banda sonora"), ni el botón "Elegir"/"Cambiar tema", ni el buscador.
- ⚠️ El título nuevo es más largo: verificar a **390×844** y **360×640** que entra en dos líneas y no empuja los botones fuera de pantalla.
- **Archivos:** `src/evento.ts`, `src/components/Musica.tsx`.
- **Terminado cuando:** no queda la palabra "DJ" en ningún texto visible; la sección se ve igual de bien en los dos tamaños.

### M3 · La música: el tema de Interstellar (el del órgano) y sin ruido — 1 asset + 1 línea de código

1. **Bajar la pista oficial** con `/tmp/yt-dlp` (como en `M1`; el original queda en `material/raw/audio/`, ignorado por git). Candidatos: *Day One*, *Where We're Going*, *S.T.A.Y.* (y *Mountains* sólo si hace falta).
2. **Elegir el tramo de 30–45 s con la melodía reconocible** (el órgano que sube), ubicándolo por envolvente y huella como se hizo con `M1`.
3. **Antes de reemplazar nada:** dejar **2 recortes de prueba** (≈ 60 s cada uno, en `/tmp` o en el server para escuchar en local) y que el usuario diga cuál es "esa". Recién ahí va el definitivo. *(Este paso es el que faltó en M1: se eligió el tema por nombre, sin escucharlo.)*
4. **Loop sin pegar dos músicas distintas:** se corta un tramo que **empiece y termine en el mismo lugar armónico** (o en una respiración/silencio natural del tema) y se cierra con **fade-in y fade-out de 0,6–1,0 s**; nada de crossfade entre pasajes ajenos. Medir la costura (últimos/primeros 10 ms por debajo de −40 dB) para que no haya clic.
5. **Calidad:** AAC-LC mono 44,1 kHz a **64–96 kbps** (se prueba 64; si se nota el siseo, 96). Objetivo **≤ 450 KB** (si no entra con 40–45 s, el loop se acorta; un tema con órgano de 30–35 s alcanza). Medir el residuo como en §2.2 (la referencia a superar es SNR 21 dB).
6. **Sacar el archivo viejo de la caché de los celulares:** se cambia el nombre (`public/media/ambiente2.m4a`) o se agrega `?v=2` en `SRC` (`src/lib/musica.ts`). Si no, quien ya escuchó la anterior puede seguir con ella hasta 7 días (la nota está en [`entornos.md`](entornos.md)).
7. **Verificar con CDP** como en `M1`: `HEAD` 200 con el byte exacto, `decodeAudioData` con la duración, botón Música, "un solo medio a la vez" con los adelantos, consola limpia.
- **Archivos:** `public/media/ambiente2.m4a` (nuevo; se borra el anterior), `src/lib/musica.ts` (1 línea), `material/raw/audio/` (originales, fuera de git).
- **Terminado cuando:** el usuario escucha el loop y dice "esa es"; **no hay ruido de fondo ni salto** (ni batido ni siseo); suena al salir del video con el fundido de siempre; ≤ 450 KB.
- **M4** (loop muestra a muestra con Web Audio, `D-99`) sigue como plan B: sólo si en el celular real se escucha el salto del loop.

---

## 4. Música: qué recomiendo

**Recomendación: el tema principal con órgano de *Interstellar*.** Es el que el usuario pidió, es instrumental, llena la pantalla sin letra y encaja con "Una noche en el cosmos".

| # | Opción | Cómo suena | Para quién |
|---|---|---|---|
| **1** ⭐ | ***Where We're Going*** (o ***Day One***) | órgano grande que sube, épico y luminoso, sin tic-tac | el "sí, esa" de la mayoría; ideal para el fondo |
| 2 | ***S.T.A.Y.*** | empieza con piano y crece al órgano; más íntimo y emotivo | si preferís que arranque suave y suba |
| 3 | ***Mountains*** | órgano + tic-tac del reloj; más tenso | menos "festejo", más película de suspenso |
| 4 | *Cornfield Chase* arreglado | el piano actual, **sin** el crossfade y a 96 kbps | si te gustó el piano pero molesta el ruido |
| 5 | Otra (A Thousand Years, Einaudi, etc.) | — | si ninguna de las anteriores te cierra |

Lo ideal: **bajo 3 pistas y te paso 2–3 recortes de 60 s para escuchar**, así elegís por oído y no por nombre (que es lo que falló la vez pasada).

---

## 5. Orden y tamaño

| # | Tramo | Archivos | ~líneas | Commit |
|---|---|---|---|---|
| 1 | **T1** · texto del DJ → "un tema para el cumple" | 2 | 6 | 1 |
| 2 | **M3** · tema de Interstellar (órgano) + loop limpio + 96 kbps | 2 (+ asset) | 1 | 1 |
| 3 | **M4** (opcional, sólo si hace falta) | 1 | 30 | 1 |

Un tramo = un commit local en `main`, `npm run build` verde, una línea en la bitácora. **Sin push hasta OK** (1 push = 1 deploy).

---

## 6. Lo que necesito de vos

1. **T1:** ¿te sirven las frases de la tabla? (si querés otro texto, pasámelo y lo pongo tal cual).
2. **Música:** confirmá la **opción 1** (el órgano de *Interstellar*). Si querés escuchar antes de decidir, decime y preparo los recortes de prueba (eso ya es trabajo, pero no toca el sitio).
3. **OK para bajar las pistas oficiales** con yt-dlp en el server (como en `M1`), sin instalar nada.
