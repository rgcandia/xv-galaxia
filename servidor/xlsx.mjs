// Generador mínimo de planillas .xlsx sin dependencias (R5-c).
// ZIP "stored" + XML con celdas de texto en línea: alcanza para una hoja con
// encabezado y filas de texto, que es lo único que exporta /admin.
// Sin fechas numéricas ni fórmulas a propósito: lo que se escribe es texto
// y Excel/Sheets/LibreOffice lo abren igual.

const TABLA_CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) c = TABLA_CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function zip(archivos) {
  const partes = []
  const central = []
  let offset = 0
  for (const [nombre, data] of archivos) {
    const nb = Buffer.from(nombre, 'utf8')
    const db = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8')
    const crc = crc32(db)

    const loc = Buffer.alloc(30)
    loc.writeUInt32LE(0x04034b50, 0)
    loc.writeUInt16LE(20, 4) // versión mínima
    loc.writeUInt16LE(0x0800, 6) // nombres en UTF-8
    loc.writeUInt16LE(0, 8) // método 0 = almacenado
    loc.writeUInt16LE(0, 10)
    loc.writeUInt16LE(0x21, 12) // fecha fija (1980-01-01): salida reproducible
    loc.writeUInt32LE(crc, 14)
    loc.writeUInt32LE(db.length, 18)
    loc.writeUInt32LE(db.length, 22)
    loc.writeUInt16LE(nb.length, 26)
    loc.writeUInt16LE(0, 28)
    partes.push(loc, nb, db)

    const cen = Buffer.alloc(46)
    cen.writeUInt32LE(0x02014b50, 0)
    cen.writeUInt16LE(20, 4)
    cen.writeUInt16LE(20, 6)
    cen.writeUInt16LE(0x0800, 8)
    cen.writeUInt16LE(0, 10)
    cen.writeUInt16LE(0, 12)
    cen.writeUInt16LE(0x21, 14)
    cen.writeUInt32LE(crc, 16)
    cen.writeUInt32LE(db.length, 20)
    cen.writeUInt32LE(db.length, 24)
    cen.writeUInt16LE(nb.length, 28)
    cen.writeUInt16LE(0, 30)
    cen.writeUInt16LE(0, 32)
    cen.writeUInt16LE(0, 34)
    cen.writeUInt16LE(0, 36)
    cen.writeUInt32LE(0, 38)
    cen.writeUInt32LE(offset, 42)
    central.push(cen, nb)

    offset += 30 + nb.length + db.length
  }
  const cenBuf = Buffer.concat(central)
  const fin = Buffer.alloc(22)
  fin.writeUInt32LE(0x06054b50, 0)
  fin.writeUInt16LE(archivos.length, 8)
  fin.writeUInt16LE(archivos.length, 10)
  fin.writeUInt32LE(cenBuf.length, 12)
  fin.writeUInt32LE(offset, 16)
  return Buffer.concat([...partes, cenBuf, fin])
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // caracteres de control no válidos en XML
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')

function columna(n) {
  let s = ''
  n += 1
  while (n > 0) {
    const m = (n - 1) % 26
    s = String.fromCharCode(65 + m) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'

function hojaXml(filas) {
  const anchos = (filas[0] || []).map((_, j) =>
    Math.min(60, Math.max(10, ...filas.slice(0, 200).map((f) => String(f[j] ?? '').length + 2))),
  )
  const cols = anchos.length
    ? `<cols>${anchos.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
    : ''
  const body = filas
    .map((fila, i) => {
      const celdas = fila
        .map(
          (v, j) =>
            `<c r="${columna(j)}${i + 1}" t="inlineStr"${i === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${esc(v)}</t></is></c>`,
        )
        .join('')
      return `<row r="${i + 1}">${celdas}</row>`
    })
    .join('')
  return (
    CAB +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}` +
    `<sheetData>${body}</sheetData></worksheet>`
  )
}

/** Libro con N hojas: [{ nombre, filas }, …] (A1 · panel de admin). */
export function armarLibro(hojas) {
  const lista = hojas.length ? hojas : [{ nombre: 'Hoja1', filas: [] }]
  const n = lista.length

  const workbook =
    CAB +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets>${lista
      .map((h, i) => `<sheet name="${esc(String(h.nombre || `Hoja${i + 1}`).slice(0, 31)).replace(/'/g, '')}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join('')}</sheets></workbook>`

  const styles =
    CAB +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
    `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
    `<borders count="1"><border/></borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
    `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>` +
    `</styleSheet>`

  const hojasTipos = lista
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
    )
    .join('')
  const contentTypes =
    CAB +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    hojasTipos +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `</Types>`

  const rels =
    CAB +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`

  const relsWb =
    CAB +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    lista
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
      )
      .join('') +
    `<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `</Relationships>`

  return zip([
    ['[Content_Types].xml', contentTypes],
    ['_rels/.rels', rels],
    ['xl/workbook.xml', workbook],
    ['xl/_rels/workbook.xml.rels', relsWb],
    ['xl/styles.xml', styles],
    ...lista.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hojaXml(h.filas || [])]),
  ])
}

/** Compatibilidad: libro de una sola hoja. */
export function armarXlsx(nombreHoja, filas) {
  return armarLibro([{ nombre: nombreHoja, filas }])
}
