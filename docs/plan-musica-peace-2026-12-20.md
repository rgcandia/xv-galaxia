# Plan · Música de fondo = *Peace* (Jeremy Zuckerman) — 2026-12-20

> **Estado:** ✅ **aplicado** (2026-12-20, OK del usuario: "apliquemos tu recomendación"): opción **A**, `M6`, `public/media/ambiente5.m4a` (206 s, 1 279 906 bytes, −19,7 LUFS, pico −1,5 dBFS), `D-104`. Detalle en `docs/bitacora.md`.
> Pedido: *"me pidieron cambiar la música, poner de fondo Peace de Jeremy Zuckerman. ¿Es posible? Armame un plan, verificalo."*
> Nada de esto tocó la web ni producción: la verificación se hizo en `/tmp` y en `material/raw/audio/` (fuera de git).

## 1 · ¿Existe y se puede conseguir? — ✅ verificado

| Qué | Resultado |
|---|---|
| La pista | **«Peace»** · Jeremy Zuckerman · *Avatar: The Last Airbender – Book 3: Fire (Music from the Animated Series)* · track 37/38 · **357 s (5:57)** · Apple Music lo lista en AR y en US (iTunes Search API, 2026-12-20) |
| Fuente | YouTube `aZyv1KSshRc` — *«Peace \| Jeremy Zuckerman»*, **358 s** · descargado con `/tmp/yt-dlp` (mismo método que *Day One*), sin 403: opus estéreo 145 kbps → **`material/raw/audio/peace-oficial.webm`** (6,46 MB, ignorado por git) |
| ¿Es la misma grabación que la oficial? | **Sí**: correlación de envolvente **1,00** entre el adelanto de Apple Music (30 s, 1,03 MB) y el audio bajado, en el segundo **149** del tema |
| Nivel | I **−15,5 LUFS**, LRA 20,2, pico verdadero **−0,4 dBFS** (más fuerte que *Day One*: hay que bajar ≈ 2,5 dB + limitador para dejar el pico ≤ −1,5 dBFS) |
| Derechos | Igual que con Interstellar (`D-98`…`D-103`): tarjeta de cumpleaños privada, sin monetización; la música es de Nickelodeon/Paramount y el master ya quedó descargado. Si bajan el video de YouTube, no nos afecta |

## 2 · Cómo es la pieza (mapa medido, RMS cada 2 s)

| Tramo | Nivel | Qué pasa |
|---|---|---|
| 0–10 s | −57 → −32 | intro que aparece de la nada |
| 10–40 s | −30 / −38 | tema tranquilo |
| 40–46 s | −24 | sube |
| 46–106 s | −31 / −26 | desarrollo melódico |
| 106–108 s | −46 | **respiro** |
| 108–144 s | −33 → −26 | crece |
| **144–164 s** | **−16,7** | **clímax 1** |
| 164–174 s | −30 | baja |
| **174–218 s** | **−15** | **clímax grande** |
| 218–234 s | −26 → −43 | calma |
| 234–262 s | −26 / −30 | regreso suave |
| 262–266 s | −44 | respiro |
| 266–300 s | −32 → −23 | vuelve a crecer |
| 300–314 s | −30 / −36 | puente |
| **314–346 s** | **−13,1** (en 342 s) | **clímax final (el más fuerte)** |
| 346–357 s | −36 → −105 | silencio |

Conclusión: **tiene 3 clímax y un final real** (se apaga en 346–357). No es un loop natural como *Day One* por la cola: cualquier tramo elegido termina en la cola/silencio y vuelve a entrar con un fade de 1 s.

## 3 · ¿Es muy pesado? — el peso es el límite

- **Hoy la página pesa 2,80 MB** en total (incluida la música actual de 1,12 MB; **antes** del audio, 1,65 MB — el video `warp.mp4` 1,08 MB manda).
- El audio **no se descarga al entrar**: se pide recién cuando termina el video.
- Tope del proyecto (`D-10`): **< 3 MB totales** → el audio nuevo debería quedar en **≤ ~1,3 MB**.

## 4 · Opciones (medidas; mono 44,1 kHz AAC, `volume=−2,5 dB` + `alimiter`, fade 1 s por punta, `+faststart`)

| Opción | Tramo | Duración | Bitrate | Peso | Página total | Qué trae |
|---|---|---|---|---|---|---|
| **A · recomendada** | **141 → 347 s** | **206 s** | 48 kbps | **1,28 MB** | **~2,98 MB** ✅ | los **3 clímax** (144–164, 174–218, 314–346), la calma del medio (218–262) y el final; arranca justo antes del primer clímax |
| B | 106 → 347 s | 241 s | 53 kbps | 1,65 MB | ~3,3 MB | + el crecimiento 108–141 (0,3 MB sobre el tope) |
| C | 0 → 347 s | 347 s | 48 kbps | 2,16 MB | ~3,6 MB | el tema entero, con la intro tranquila (0–106) |
| D | 266 → 347 s | 81 s | 64 kbps | 0,67 MB | ~2,3 MB | la calma + el **clímax final** (el más reconocible), liviano |

*(Pico medido en las pruebas: −0,8 / −1,4 dBFS según el tramo; en la implementación se ajusta el limitador hasta dejarlo ≤ −1,5 dBFS como en `M5`.)*

**Recomendación: A.** Es *Peace* casi entera (falta sólo la intro de 106 s), caen los tres clímax y respeta el tope de 3 MB. El arranque en 141 s es un fade de 1 s que entra al primer clímax; el final se apaga solo en 346–347 y el loop vuelve a 141 s.
Si el pedido es "el tema completo sí o sí", es **C** (la página quedaría en 3,6 MB; se puede bajar a 40 kbps → 1,8 MB si hiciera falta).

## 5 · Tramo `M6` ✅ aplicado

| Paso | Archivo | Qué |
|---|---|---|
| 1 | `public/media/ambiente5.m4a` (nuevo) | tramo elegido, AAC-LC mono 44,1 kHz, `+faststart`, fade 1 s por punta; **nombre nuevo = saltea la caché de 7 días** (ver `docs/entornos.md`) |
| 2 | `public/media/ambiente4.m4a` | se borra |
| 3 | `src/lib/musica.ts` | `SRC` → `/media/ambiente5.m4a` (1 línea + comentario) |
| 4 | `docs/decisiones.md` | `D-104`: música = *Peace* (reemplaza `D-103`; se anota la fuente, el tramo elegido y el peso) |
| 5 | `docs/bitacora.md`, `AHORA.md` | una fila por tramo + estado |
| 6 | build y push | `npm run build` verde, commit en `main`, push (1 deploy), verificación con polling: bundle nuevo + `sha256` de `/media/ambiente5.m4a` |

**Terminado cuando:** la web publicada pide `/media/ambiente5.m4a`, el archivo coincide en sha256 con el local, la página queda dentro del tope de peso y el usuario lo escucha en el celular (Q4).

**No entra en `M6`:** tocar el video, la sección de la banda sonora (invitados) ni el volumen de fondo (`VOLUMEN = 0,5` en `musica.ts`; se puede subir si *Peace* queda baja).
