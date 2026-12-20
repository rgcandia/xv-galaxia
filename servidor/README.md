# servidor · confirmación de xv-galaxia

Servidor propio del proyecto (E0, pedido del usuario 2026-12-20). **Cero dependencias** (sólo `node:`),
**cero base de datos** (JSON con escritura atómica en `datos/`, que no va al repo).

## Qué expone

| Método | Ruta | Para qué |
|---|---|---|
| `POST` | `/api/rsvp` | `{nombre, apellido, asistencia: 'si'\|'no', hp}` → `{ok, estrellas}`. Si el mismo apellido+nombre confirma dos veces, actualiza (no duplica). `hp` es el campo trampa (si viene lleno, no guarda). |
| `GET` | `/api/cielo` | `{estrellas, temas}` — **sólo totales**, nunca nombres. |
| `POST` | `/api/musica` | `{tema, artista, url}` → `{ok, temas}`. Deduplica por artista+tema. |
| `GET` | `/admin?llave=…` | Listado en HTML para el anfitrión (confirmaciones + temas + botones de CSV). |
| `GET` | `/admin/lista.csv?llave=…` | Confirmaciones en CSV. |
| `GET` | `/admin/musica.csv?llave=…` | Temas propuestos en CSV. |
| `GET` | `/salud` | `{ok:true}`. |

Reglas: CORS sólo para los orígenes permitidos · freno por IP y por endpoint (12/min en los `POST`,
60/min en `/api/cielo`, 40/min en `/admin`) · cuerpo ≤ 2 KB · la API pública **nunca** devuelve nombres.

## Correr a mano (local)

```bash
cd servidor
PUERTO=5198 DATOS=./datos node servidor.mjs
# llave admin: sale por consola la primera vez y queda en datos/llave.txt (chmod 600)
curl -s localhost:5198/salud
```

## Variables de entorno

| Variable | Por defecto | Qué es |
|---|---|---|
| `PUERTO` | `5198` | Puerto local (5199 es Vite). |
| `HOST` | `127.0.0.1` | Escucha sólo local: lo publica el túnel de Cloudflare. |
| `DATOS` | `./datos` | Dónde viven `rsvp.json`, `musica.json`, `llave.txt`. |
| `ORIGENES` | `https://galaxia.orangetech.com.ar,http://localhost:5199,http://localhost:4173` | Orígenes con CORS. |
| `LLAVE_ADMIN` | (generada en `datos/llave.txt`) | Llave de `/admin`. |
| `SMTP_HOST` | — | ej. `smtp.gmail.com`. Sin esto **no se manda mail** (todo lo demás funciona igual). |
| `SMTP_PUERTO` | `465` | TLS implícito. |
| `SMTP_SEGURO` | — | `no` sólo para un servidor de pruebas local. |
| `SMTP_USUARIO` | — | Casilla completa. |
| `SMTP_CLAVE` | — | Contraseña de aplicación. |
| `MAIL_DE` | = `SMTP_USUARIO` | Remitente. |
| `MAIL_PARA` | — | Destinatarios del aviso, separados por coma. |

El aviso por mail sale **sólo cuando una confirmación nueva pasa a "sí"** (o cambia de "no" a "sí").
Si el mail falla, la confirmación ya quedó guardada igual.

## Correrlo como servicio (usuario `tic`, sin sudo)

```bash
mkdir -p ~/.config/systemd/user
cp servidor/xv-galaxia-api.service ~/.config/systemd/user/
# editar el archivo con las variables SMTP (o usar EnvironmentFile=~/.config/xv-galaxia-api.env)
systemctl --user daemon-reload
systemctl --user enable --now xv-galaxia-api
systemctl --user status xv-galaxia-api
journalctl --user -u xv-galaxia-api -f
```

## Publicarlo: Cloudflare Tunnel → `api.galaxia.orangetech.com.ar`

El sitio estático vive en Cloudflare Workers (`galaxia.orangetech.com.ar`); la API sale por el túnel
de Cloudflare que ya corre en el servidor (`cloudflared`), apuntando a `http://127.0.0.1:5198`:

```yaml
- hostname: api.galaxia.orangetech.com.ar
  service: http://127.0.0.1:5198
```

⚠️ El `config.yml` del túnel actual no es legible sin sudo. Dos caminos (decisión del usuario):
1. sumar la regla al túnel existente (necesita acceso con sudo al archivo), o
2. un **túnel propio** de xv-galaxia corriendo como usuario `tic` (config en `~/.cloudflared/`), con
   su CNAME `api.galaxia` en el panel de Cloudflare.

## Backup

Cada archivo es JSON legible: copiar `servidor/datos/rsvp.json` y `musica.json` alcanza.
Sugerencia: un `cp` diario a `~/backups/xv-galaxia/` (a mano o por cron del usuario).
