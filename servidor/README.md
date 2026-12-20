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

## Publicado: Cloudflare Tunnel → `https://galaxia-api.alejndrogcandia.online`

La API está publicada en **`https://galaxia-api.alejndrogcandia.online`** `→ http://127.0.0.1:5198`
por un **túnel propio** de xv-galaxia (id `021dd9d7-a709-487e-abda-df103f1f1094`, nombre `xv-galaxia`),
corriendo como usuario `tic` con `systemd --user` (`xv-galaxia-tunel.service`). No toca el túnel
compartido del servidor (`bot-norbridge`).

- Config del túnel: `~/.cloudflared/xv-galaxia.yml` (fuera del repo).
- Credenciales: `~/.cloudflared/021dd9d7-a709-487e-abda-df103f1f1094.json` (fuera del repo).
- DNS: CNAME `galaxia-api.alejndrogcandia.online` (proxied) → `021dd9d7-….cfargotunnel.com`.

```bash
mkdir -p ~/.config/systemd/user
cp servidor/xv-galaxia-tunel.service ~/.config/systemd/user/
systemctl --user daemon-reload && systemctl --user enable --now xv-galaxia-tunel
# que el servicio siga con la sesión cerrada (sin sudo en este server)
loginctl enable-linger tic
```

Por qué no `api.galaxia.orangetech.com.ar`: la zona `orangetech.com.ar` está en otra cuenta de
Cloudflare a la que este server no tiene acceso (la credencial de `cloudflared` sólo ve
`alejndrogcandia.online`). Y un subdominio de dos niveles (`api.galaxia.…`) **no lo cubre el
certificado Universal gratis**: falla el TLS (probado: *sslv3 alert handshake failure*). De ahí
`galaxia-api.` de un solo nivel, que sí entra en `*.alejndrogcandia.online`. El origen
`https://galaxia.orangetech.com.ar` está en `ORIGENES` (CORS).

## Backup

Cada archivo es JSON legible: copiar `servidor/datos/rsvp.json` y `musica.json` alcanza.
Sugerencia: un `cp` diario a `~/backups/xv-galaxia/` (a mano o por cron del usuario).
