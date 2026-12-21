# Plan · Panel de administración (responsivo + Excel único) — 2026-12-21

> **Estado: ✅ EJECUTADO A1–A2 (2026-12-21, D-117)** — A3 (docs + reinicio del servicio) en el mismo cierre. Respuestas: nombre `xv-galaxia-datos.xlsx` ✔ · sin auto-refresco ✔ · rutas viejas quedan ocultas, no se borran ✔.
> Dueño: `servidor/servidor.mjs` → `getAdmin()` (hoy: HTML mínimo, `margin: 24px`, **sin `<meta viewport>`**,
> dos tablas y **5 botones** de descarga: 2 Excel + 2 CSV + Actualizar).
> El panel **no** está en Cloudflare Pages: vive en la API (`https://galaxia-api.alejndrogcandia.online/admin?llave=…`),
> así que publicarlo = **reiniciar el servicio `xv-galaxia-api`** (no es un deploy de Pages).

## Qué pide el usuario

1. Que el panel **se vea lindo en el celular** (hoy sin viewport se ve chiquito y desborda).
2. **Un solo archivo Excel** con los invitados **y** los temas (hoy son dos archivos).
3. Que **visualmente se vea genial** en general.

## Cómo va a quedar

**Arriba:** rótulo *Panel* · título **“Mis 15 · Confirmaciones”** · la fecha y hora de los datos + botón
**Actualizar** (link a `/admin?llave=…`).

**Resumen en 4 tarjetas** (2×2 en celular, 4 en fila en compu):
`Estrellas encendidas` (verde/dorado) · `No vienen` · `Respuestas` · `Temas propuestos`.

**Un único botón grande y ancho:** `Descargar Excel (invitados + temas)` → `/admin/datos.xlsx?llave=…`
(48 px de alto, dorado del sitio; abajo, chico: “153 KB · hoja Invitados + hoja Temas”).

**Invitados (N):**
- **En celular:** una lista de tarjetas — `Apellido, Nombre` en grande, chip `Viene` (verde) / `No viene`
  (rojo suave), la fecha chica abajo a la derecha. Nada de scroll horizontal.
- **En compu (≥ 720 px):** tabla clásica (Cuándo · Apellido, Nombre · ¿Viene?).
- Vacío: “Todavía nadie confirmó.”

**Temas (N):** igual — tarjeta `Tema` / `Artista` / fecha, con el link solo si existe; en compu, tabla.

**Estilo:** paleta de la invitación (fondo `#03040a`, tarjetas `#0b132b` con borde tenue, texto `#e2e8f0`,
dorado `#ffd166`, cian `#00f0ff` para acentos). Siempre oscuro (es la marca del sitio). **Sin recursos
externos** (ni fuentes ni scripts: un solo HTML con CSS embebido, como ahora). Contraste ≥ 4.5:1, toques ≥ 44 px.

## Excel único (`/admin/datos.xlsx?llave=…`)

Un archivo `xv-galaxia-datos.xlsx` con **dos hojas**:

| Hoja | Columnas |
|---|---|
| `Invitados` | Fecha · Apellido · Nombre · ¿Viene? (`Sí` / `No`) |
| `Temas` | Fecha · Artista · Tema · Link |

`servidor/xlsx.mjs` hoy arma **una** sola hoja (`armarXlsx(nombreHoja, filas)`). Se generaliza a
**`armarLibro([{ nombre, filas }, …])`** (workbook con N `<sheet>`, N `sheetN.xml`, `[Content_Types].xml`
y `xl/_rels/workbook.xml.rels` con N relaciones) y `armarXlsx` queda como envoltorio de una hoja.
Cero dependencias, igual que hoy.

Las rutas viejas (`/admin/lista.xlsx`, `/admin/musica.xlsx`, y los `.csv`) **siguen funcionando** (por si
hay links guardados) pero **desaparecen del panel**: el panel muestra un solo botón.

## Tramos (cada uno = 1 commit, `npm run build` verde, se prueba solo)

| # | Qué entra | Archivos | Terminado cuando |
|---|---|---|---|
| **A1** | Excel único multi-hoja: `armarLibro`, ruta `/admin/datos.xlsx` | `servidor/xlsx.mjs`, `servidor/servidor.mjs` | descomprimo el zip y valido XML/hojas con un script; con datos reales de prueba trae 2 hojas y filas correctas; vacío trae sólo encabezados; sin llave → 404. Se borran las filas de prueba. |
| **A2** | Panel nuevo: viewport, paleta, resumen, botón único, tarjetas en celular / tabla en compu, estados vacíos | `servidor/servidor.mjs` (solo `getAdmin`) | verificado con Chrome headless a 390×844, 360×640 y 1366×768: 0 desborde horizontal, botón ≥ 44 px, contraste de los chips, captura revisada. |
| **A3** | Cierre: `docs/bitacora.md`, `D-117`, `AHORA.md` | docs | commit de docs. Reinicio `xv-galaxia-api` y verificación en el link real. |

**No entra:** nada del front (`src/`), nada de Pages, ni tocar la llave, ni cambiar cómo se guardan los datos.

## Preguntas abiertas (responder con el OK)

1. **Nombre del archivo Excel:** `xv-galaxia-datos.xlsx` (propuesto) o `confirmaciones-y-temas.xlsx`.
2. **¿Auto-actualizar?** Propongo no: refrescar con el botón *Actualizar* (evita recargar mientras leés).
3. **¿Las rutas CSV/Excel sueltas se quedan ocultas (propuesto) o se borran?**
