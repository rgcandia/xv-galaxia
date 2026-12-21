// Backup de los datos de la confirmación y de la música (R5-b).
//
// Cero dependencias. Copia servidor/datos/*.json a servidor/backups/AAAA-MM-DD/
// y borra las copias de más de 30 días. Se corre a mano o con un timer de
// systemd (ver docs/entornos.md):
//   node servidor/backup.mjs
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url))
const DATOS = join(AQUI, 'datos')
const COPIAS = join(AQUI, 'backups')
const GUARDAR_DIAS = 30

if (!existsSync(DATOS)) {
  console.error('No existe', DATOS)
  process.exit(1)
}
const hoy = new Date().toISOString().slice(0, 10)
const destino = join(COPIAS, hoy)
mkdirSync(destino, { recursive: true })
for (const f of readdirSync(DATOS)) {
  if (f.endsWith('.json')) cpSync(join(DATOS, f), join(destino, f))
}
const limite = Date.now() - GUARDAR_DIAS * 86400000
for (const d of readdirSync(COPIAS)) {
  const t = new Date(d + 'T00:00:00Z').getTime()
  if (!Number.isNaN(t) && t < limite) rmSync(join(COPIAS, d), { recursive: true, force: true })
}
console.log('Backup en', destino)
