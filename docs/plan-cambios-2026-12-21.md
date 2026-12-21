# Plan · Cambios pedidos (2026-12-21) · tipografía elegante + fecha 6/2 + vestimenta

> **Estado:** ✅ **T1 + C1 + H1 ejecutados** (OK del usuario, 2026-12-21): opción **A** (Cormorant Garamond), UI `system-ui`, fecha 6/2, vestimenta con la frase de Tiana y **hora 12:00 hs provisoria**. Decisiones `D-105`, `D-106`, `D-107`, `D-108`. Falta el horario real (lo pasa el usuario) y el push.
> **Fecha:** 2026-12-21
> **Lo reemplaza:** complementa [`plan-redaccion-y-musica-2026-12-20.md`](plan-redaccion-y-musica-2026-12-20.md)
> y [`plan-cambios-2026-12-20.md`](plan-cambios-2026-12-20.md) (toca los textos de `R1`/`D-101` y el dato de `D2`).
> Las decisiones nuevas se anotan en [`decisiones.md`](decisiones.md) al aprobar (`D-105`…).

---

## 1. Lo que dijo el usuario

> "me pidieron unos cambios: cambiar el tipo de letra, la fuente, por una más elegante (¿podrías revisarlo y darme opciones?),
> cambiar la fecha para el 6 de febrero, el horario ahora te digo. Vestuario: poner que venga de elegante sport,
> cualquier color pueden usar menos azul noche ni plateado. Armame un plan de esto."

---

## 2. Lo que encontré

### 2.1 La tipografía: hoy **no se está cargando ninguna fuente** (el hallazgo importante)

`src/styles/global.css` declara dos fuentes:

```css
--font-display: 'Cormorant Garamond', 'Times New Roman', serif;
--font-ui: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
```

…pero **no hay `@font-face`, ni `<link>` a Google Fonts, ni archivos `.woff2` en `public/` ni en `dist/`**
(verificado en el código y en el build). Ninguna de las dos se descarga. En la práctica:

- **Títulos, nombre y datos** → se ven en **Times New Roman** (Android: Noto Serif). Por eso "la letra no es elegante".
- **Interfaz** (botones, etiquetas, párrafos) → fuente del sistema (`SF Pro` / `Roboto`), que se ve bien.

O sea: la invitación fue **diseñada para Cormorant Garamond** (el CSS pide peso 300 para *"Una noche en el cosmos"*,
400 itálica para *"Tiana"*, 500 itálica para los títulos de sección), pero esa fuente nunca llegó al celular.
Cargarla **restaura el diseño original** con cambios mínimos de código.

Si se agrega una fuente, va **alojada en el sitio** (`public/fonts/`, `@font-face`, preload): sin pedidos a
Google/terceros, igual que las imágenes y la música. Todas las candidatas son libres (SIL OFL), se pueden self-hostear.

### 2.2 Opciones de fuente (medidas hoy contra Google Fonts, subset `latin`, woff2 variable)

| Opción | Familia | Cómo se ve | Peso (normal + itálica) | Página total* | Veredicto |
|---|---|---|---|---|---|
| **A · recomendada** | **Cormorant Garamond** (300–700 + itálica) | Garamond clásico, trazo fino y cálido, itálica preciosa. Es **la fuente que el CSS ya pide**: no hay que reescribir estilos | 36,8 + 38,3 = **75 KB** | ~2,97 MB | La que da el aire "invitación de lujo clásica" y respeta lo diseñado |
| **B** | **Playfair Display** (400–600 + itálica) | Editorial, más dramática y de mayor contraste; más "revista de moda", con más presencia | 37,5 + 37,9 = **75 KB** | ~2,97 MB | Muy linda; pesa más visualmente, pide bajar un poco los pesos del CSS |
| **C** | **Bodoni Moda** (400–600 + itálica) | Didone de alta costura, contraste extremo (gruesos finísimos); la más liviana | 25,3 + 29,6 = **55 KB** | ~2,95 MB | Elegantísima para títulos grandes; los trazos finos piden no usarla en cuerpos chicos |
| **D** | **Italiana** o **Marcellus** (1 peso) | Minimalista / romana, muy elegante | 10–14 KB | ~2,91 MB | **No tienen itálica** → habría que sacar la cursiva de "Tiana", títulos y vestimenta (cambia el diseño). Alternativa si buscan algo más moderno/minimal |

\* **Peso:** la página móvil hoy pesa **~2,90 MB** (medido: 2 897 874 bytes, sumando JS+CSS+imágenes+música+video).
El tope de `D-10` es **3 MB**. Cualquier opción entra: A/B la dejan en ~2,97 MB, C en ~2,95 MB.
Si se quiere más margen: (a) subsetear la fuente a los caracteres del español (**−20 KB**, A queda en 56 KB),
o (b) recomprimir `luna.avif` (91,8 KB, la imagen más pesada) en un micro-tramo aparte.

**Sobre la fuente de la interfaz (`--font-ui`):**
- Recomendación: **dejarla en `system-ui`** (0 KB, se ve nativa en iPhone y Android) y quitar el `'Inter'` muerto del token.
- Opcional: cargar **Jost** (geométrica, 25 KB variable) si quieren que las etiquetas en mayúsculas también tengan
  una sans propia; llevaría la página a ~3,00 MB (justo en el tope).

### 2.3 Fecha: **6 de febrero de 2027 cae sábado** ✅ (hoy 2/2/2027 cae martes)

La fecha aparece en:
- `src/evento.ts` → `fechaISO: '2027-02-02'`, `fechaTexto: '2 de febrero'`
- `index.html` → `og:description`: *"… · 2 de febrero de 2027. …"* (está hardcodeada)
- `docs/datos-evento.md` → tabla y notas

### 2.4 Vestimenta: hoy dice otra cosa

- `src/evento.ts` → `secciones.orbita`: `estilo: 'Vení como quieras'`, `texto: 'Tiana va de azul noche.'`
- Se muestran tal cual en `Universo.tsx` (`.vestimenta` en itálica + `.dato-chico` abajo). **No hace falta tocar JSX.**
- Copia propuesta (voseo singular, como el resto del sitio):
  - `estilo`: **`Elegante sport`**
  - `texto`: **`Cualquier color, salvo azul noche y plateado. Tiana va de azul noche.`**
  - (Se puede dejar en `Cualquier color, salvo azul noche y plateado.` si prefieren no repetir "azul noche".)

### 2.5 Horario: **provisorio en 12:00 hs** (✅ hecho, `H1`, `D-108`)

Pedido del usuario (2026-12-21): *"pone de horario 12 hs, al mediodía, porque no sé realmente a qué hora
es; después lo cambiamos"*. `hora: '12:00 hs'`, `recepcion: 'Recepción desde las 11:30 hs'` (el mismo
desfasaje de 30 min). Sigue `provisional: true`.

---

## 3. Propuesta — tramos (uno = un commit; no se escribe código sin OK)

### T1 · Tipografía elegante, alojada en el sitio · ✅ hecho (`D-105`) · ~5 archivos + 2 fuentes

- Según la opción elegida (A/B/C/D), bajar los dos `.woff2` (normal + itálica, variable) a `public/fonts/`.
- `src/styles/global.css`: `@font-face` (`font-display: swap`) + actualizar `--font-display`; quitar `'Inter'` de `--font-ui` (queda `system-ui`).
- `index.html`: `<link rel="preload" as="font" type="font/woff2" crossorigin>` de los dos archivos.
- `public/_headers`: `/fonts/*` → `Cache-Control: public, max-age=31536000, immutable`.
- Ajuste fino **sólo si hace falta** (se mide con CDP): tamaño/peso/interlínea en `src/styles/portada.css` y `src/components/universo.css` + `mapa.css` (Cormorant tiene ojo más chico que Times New Roman; puede pedir +5/10 % de cuerpo).
- **Terminado cuando:** a 390×844 y 1366×768 los títulos, "Tiana" y los datos se ven en la fuente nueva; 0 pedidos a terceros; sin salto de tipografía al cargar; `npm run build` verde; la página queda ≤ 3 MB.

### C1 · Contenido: fecha 6/2 + vestimenta elegante sport · ✅ hecho (`D-106`, `D-107`) · 3 archivos

- `src/evento.ts`: `fechaISO: '2027-02-06'` · `fechaTexto: '6 de febrero'` · `orbita.estilo: 'Elegante sport'` · `orbita.texto` con la copia aprobada (y comentarios al día).
- `index.html`: `og:description` → *"Una noche en el cosmos · 6 de febrero de 2027. Acompáñame a cruzar la galaxia."*
- `docs/datos-evento.md`: fecha (sábado 6/2) y dress code (`Elegante sport · sin azul noche ni plateado`).
- **Terminado cuando:** portada, **Cuándo y dónde** y `og:` muestran el sábado 6 de febrero de 2027; **Qué me pongo** muestra el texto nuevo; `npm run build` verde.
- Nota: `provisional: true` **queda** mientras el nombre y la hora sigan provisionales.

### H1 · Horario provisorio 12:00 hs · ✅ hecho (`D-108`)

- `src/evento.ts` → `nucleo.hora: '12:00 hs'`, `nucleo.recepcion: 'Recepción desde las 11:30 hs'`; `docs/datos-evento.md` al día.
- **Terminado cuando:** **Cuándo y dónde** muestra la hora y la recepción coherentes entre sí. ✅
- **Falta:** el horario real → otro tramo corto cuando el usuario lo confirme.

---

## 4. Decisiones a anotar (al aprobar)

| Id | Decisión | Motivo |
|---|---|---|
| `D-105` | Fuente display **Cormorant Garamond** (o la elegida), self-host woff2 en `public/fonts/`, `@font-face` + preload; UI en `system-ui` | Hoy no se carga ninguna fuente y se ve Times New Roman (el CSS fue escrito para Cormorant) |
| `D-106` | Fecha = **sábado 6 de febrero de 2027** | Pedido del usuario 2026-12-21 |
| `D-107` | Vestimenta = **Elegante sport**, cualquier color salvo azul noche y plateado | Pedido del usuario 2026-12-21; reemplaza `D-83`/`D-101-a` |

---

## 5. Preguntas abiertas (para arrancar)

1. **¿Qué fuente?** A (Cormorant Garamond, recomendada) · B (Playfair Display) · C (Bodoni Moda) · D (Italiana/Marcellus, sin itálica).
2. **¿La UI sigue en system-ui** (recomendado) o sumamos **Jost** (+25 KB)?
3. **Vestimenta:** ¿"Cualquier color, salvo azul noche y plateado. **Tiana va de azul noche.**" o sin la última frase?
4. **Fecha:** ¿el 6 de febrero queda firme? (la pongo en `evento.ts` igual; el flag `provisional` describe el nombre).
5. **Horario:** ~~cuando lo tengas, entra como `H1`~~ ✅ provisorio 12:00 hs (`D-108`).
