# Entornos — dónde corre y cómo se publica

> **Estado:** 🟢 vivo
> **Fecha:** 2026-11-21
> **Manda:** este doc para todo lo operativo (puertos, comandos, deploy).

---

## Local

| | |
|---|---|
| **Ruta** | `/home/tic/proyectos/xv-galaxia` |
| **Puerto** | **5199** (fijo, `strictPort: true`) |
| **URL** | http://localhost:5199 |
| **Node** | v22.23.1 · npm 11.18.0 |
| **Servidor** | `server-tic` — Ubuntu 24.04, usuario `tic`, **compartido con otros proyectos** |

```bash
npm install
npm run dev       # http://localhost:5199
npm run build     # tsc --noEmit && vite build  → dist/
npm run preview   # sirve dist/ en :5199
```

## Puertos del servidor (no reutilizar)

| Puerto | Quién |
|---|---|
| 3000 | portal-norbridge (prod) |
| 3100 | portal-v2 (staging) |
| 4001 | — (servicio del portal) |
| 5432 | PostgreSQL |
| 8000 | pdf-serve |
| 8080 / 8443 / 8880 | proxies del server |
| 27117 / 20241 | servicios internos |
| **5199** | **xv-galaxia ← este proyecto** |

## Aislamiento

- 🔒 **No tocar** otros directorios de `/home/tic/proyectos/`, ni sus contenedores, volúmenes o bases.
- **Sin Docker**, sin cron, sin `.env` compartidos, sin base de datos local.
- **API propia** (`servidor/`, `D-85`/`D-88`): Node 22 sin dependencias en `127.0.0.1:5198` (`systemd --user` `xv-galaxia-api`) publicada por un **túnel propio** de Cloudflare (`xv-galaxia-tunel`) en `https://galaxia-api.alejndrogcandia.online` → `api.galaxia` en el front. Ya no hay Apps Script. Ver [`servidor/README.md`](../servidor/README.md).
- El material pesado (`material/raw/`) no se publica: lo que se sirve está en `public/media/`.

## Acceso al servidor (Cloudflare Tunnel)

La entrada SSH **no** es por IP ni por el puerto 22: pasa por un túnel de Cloudflare.

```bash
ssh -o ProxyCommand="cloudflared access ssh --hostname %h" tic@ssh.alejndrogcandia.online
```

Para no repetir el flag, en `~/.ssh/config` **de la máquina del usuario**:

```
Host xv
    HostName ssh.alejndrogcandia.online
    User tic
    ProxyCommand cloudflared access ssh --hostname %h
```

### Subir archivos al server

```bash
scp TU_ARCHIVO.mp4 xv:/home/tic/proyectos/xv-galaxia/material/raw/video/
```

Con progreso y reanudable (el túnel corta en subidas largas):

```bash
rsync -avh --progress -e "ssh -o ProxyCommand='cloudflared access ssh --hostname %h'" \
  TU_ARCHIVO.mp4 tic@ssh.alejndrogcandia.online:/home/tic/proyectos/xv-galaxia/material/raw/video/
```

> `cloudflared` corre en la **máquina del usuario**, no en el server.
> Un MP4 ya comprimido no gana nada con `-C`: no usar.

---

## API de la confirmación (✅ publicada, E0)

| | |
|---|---|
| **URL pública** | `https://galaxia-api.alejndrogcandia.online` (túnel propio `xv-galaxia`) |
| **Local** | `127.0.0.1:5198` · `systemd --user` `xv-galaxia-api` (datos en `servidor/datos/`, fuera de git) |
| **Túnel** | `systemd --user` `xv-galaxia-tunel` · `~/.cloudflared/xv-galaxia.yml` · `D-88` |
| **Mail** | SMTP opcional desde `~/.config/xv-galaxia-api.env` (sin casilla, la confirmación se guarda igual) |
| **Listado** | `https://galaxia-api.alejndrogcandia.online/admin?llave=…` (llave en `servidor/datos/llave.txt`) |

```bash
systemctl --user status xv-galaxia-api xv-galaxia-tunel
loginctl enable-linger tic        # que sigan con la sesión cerrada
journalctl --user -u xv-galaxia-api -f
```

## Producción (✅ ya deployado)

**URL pública (dominio propio):** https://galaxia.orangetech.com.ar
**URL interna del Worker:** https://xv-galaxia.alejandrogcandia.workers.dev (misma app)
Deploy automático: cada `git push` a `main` reconstruye y publica (Cloudflare Workers Builds).

**Último deploy:** 2026-12-20 — push `dee352b`→`1473087` (**4 commits**: `M6` música = *Peace* 141–347 s en `ambiente5.m4a` 1 279 906 bytes + plan y docs), **1 deploy**, ~60 s. Verificado: bundle `index-ByJfvuYg.js` y `/media/ambiente5.m4a` con sha256 `b16ee97b…dc17`.
**Anterior:** push `43bc36e`→`dee352b` (**2 commits**: `M5` música de fondo = *Day One* 53–193 s en `ambiente4.m4a` 1 150 355 bytes + docs), **1 deploy**, en producción ~45 s después. Verificado: bundle `index-BzO2_gVc.js` igual al local y `/media/ambiente4.m4a` con sha256 `a048dade…a2d7` igual al local.
**Anterior:** push `666a04b`→`43bc36e` (**5 commits**: docs del favicon, plan de redacción+música, `R1` redacción + vestimenta A `796058b`, `M4` música `Day One` + recortes `8067ba8`, docs `43bc36e`), **1 deploy**, en producción ~45 s después. Verificado: bundle `index-DhR-nm_i.js` igual al local · `/media/ambiente3.m4a` 304 789 bytes (sha256 `e561999e…a65c` igual al local) · `/media/prueba-c1…c4.m4a` con sha256 iguales a los locales · `/admin?llave=…` 200 y sin llave 404.
**Anterior:** 2026-12-20 — push `16796b4`→`666a04b` (favicon: estrella de 4 puntas dorada en `favicon.svg` + `apple-touch-icon.png` 180×180; 2 commits), **1 deploy**. Verificado: HTML con `rel="icon"`, `/favicon.svg` 583 bytes y `/apple-touch-icon.png` 18 520 bytes (sha256 iguales a los locales).
Anterior: `87f00f2`→`e6a76df` (plan de ajustes + `C1` constelación + `C2` teclado + `M1` música *Cornfield Chase*), 1 deploy.

⚠️ `/media/*` se cachea **7 días** (`max-age=604800`): el edge se refresca solo con el deploy (al reemplazar `ambiente.m4a` se sirvió el nuevo a los ~60 s), pero **los navegadores que ya habían bajado el archivo viejo pueden seguir usando el suyo** hasta una semana. Para que el cambio se note sí o sí en un reemplazo con el mismo nombre, se le cambia el nombre o se agrega un `?v=…` en `musica.ts`. Ojo: un archivo **borrado** del deploy (`ambiente.m4a`) puede seguir respondiendo 200 desde la caché del edge (`cf-cache-status: HIT`) hasta que expire; como el código ya no lo pide, no afecta.

> 📌 **El dominio aparece en UN solo lugar del código**: el `og:image` de `index.html`.
> Si algún día se agrega dominio propio, se cambia esa línea y nada más.

## Producción (a partir de `F5`)

| | |
|---|---|
| **Hosting** | Cloudflare Pages |
| **URL** | `https://<proyecto>.pages.dev` |
| **Build** | `npm run build` · output `dist/` |
| **Variables de entorno** | ninguna (el front es estático) |
| **Indexación** | `noindex, nofollow` (invitación privada) |
| **Costo** | $0 · ancho de banda ilimitado |

**Publicar (borrador, a confirmar en `F5`):**

```bash
npm run build
npx wrangler pages deploy dist --project-name=xv-galaxia
```

Alternativa sin CLI: conectar el repo en el panel de Cloudflare Pages (build command `npm run build`,
output `dist`).

## Checklist antes de publicar

- [ ] `npm run build` verde
- [ ] Peso dentro del presupuesto (`dist/` + assets < 3 MB; primer pintado < 250 KB)
- [ ] `og:image` 1200×630 y título correctos (probar el link en WhatsApp)
- [ ] `robots.txt` con `Disallow: /` y `<meta name="robots" content="noindex">`
- [ ] Sin datos personales en el bundle ni en la URL
- [ ] QA de §6 del [plan](plan-invitacion-xv-2026-11-21.md) pasado en dispositivos reales
- [ ] El RSVP escribe en la planilla correcta (probar con un token de prueba)

## Rollback

Cloudflare Pages guarda cada deploy: en el panel → *Deployments* → elegir el anterior → *Rollback*.
No hay base de datos que revertir; el único estado está en la planilla de Google.

---

## Git / GitHub

| | |
|---|---|
| **Repo** | `https://github.com/rgcandia/xv-galaxia` (creado vacío el 2026-11-21) |
| **Remote** | `origin` → `git@github.com:rgcandia/xv-galaxia.git` |
| **Rama** | `main` |

### ⚠️ La llave SSH del server NO sirve para este repo

`~/.ssh/id_ed25519` es un **deploy key de `colegionorbridge/Portal-Norbridge`**
(`ssh -T git@github.com` → *"Hi colegionorbridge/Portal-Norbridge!"*). Un deploy key sólo abre **su**
repo: al pushear acá GitHub responde *"Could not read from remote repository"*.

### La llave de este proyecto

Se generó una llave **exclusiva**, sin passphrase:

```
~/.ssh/id_ed25519_xvgalaxia       (privada, chmod 600)
~/.ssh/id_ed25519_xvgalaxia.pub   (pública)
```

**Estado: ✅ instalada y funcionando** (2026-11-21) — deploy key con write access en `rgcandia/xv-galaxia`.
El repo ya tiene `core.sshCommand` seteado, así que **`git push` funciona sin flags**:

```bash
cd /home/tic/proyectos/xv-galaxia
git push          # listo, usa la llave correcta
```

> ⚠️ El `-o IdentitiesOnly=yes` es clave: sin eso, SSH ofrece primero la llave del portal y GitHub
> responde "repository not found" (porque esa llave es de otro repo).

**Instalación (una vez, por el usuario):**
GitHub → repo `xv-galaxia` → *Settings* → *Deploy keys* → *Add deploy key* → pegar la pública →
**tildar "Allow write access"**.

**Push (sin tocar `~/.ssh/config` ni afectar otros proyectos):**

```bash
GIT_SSH_COMMAND='ssh -i ~/.ssh/id_ed25519_xvgalaxia' git push -u origin main
```

Para no repetir el flag, se puede dejar en el repo:

```bash
git config core.sshCommand 'ssh -i ~/.ssh/id_ed25519_xvgalaxia'
```

> Alternativa sin tocar SSH: Personal Access Token fine-grained (*Contents: read & write* sólo en este
> repo) y remote por HTTPS. Se descartó por default: el token queda en texto en `.git/config`.
> Ver [`decisiones.md`](decisiones.md) `D-16`.

## Caché (tramo C3)

`public/_headers` → `dist/_headers`. Reglas: `/assets/*` inmutable 1 año (llevan hash en el nombre),
`/media/*` 7 días + `stale-while-revalidate`, `/` y `/index.html` siempre frescas.

**Verificado el 2026-11-21 (deploy `9dcfcf5`): Cloudflare Workers SÍ respeta `_headers`.** Se comprueba con
`curl -sI https://galaxia.orangetech.com.ar/media/warp.mp4 | grep -i cache-control`.
Si sigue devolviendo `max-age=0, must-revalidate`, Workers Assets no lo lee y hay que hacerlo con una
**Cache Rule** del panel (Rules → Cache Rules → Cache eligibility: eligible, Edge TTL: 7 días, para
`/media/*`). Mismo resultado, gratis.
