/**
 * xv-galaxia · aviso por mail de cada confirmación (E0)
 *
 * Sin dependencias: un cliente SMTP mínimo sobre node:tls / node:net.
 * Se configura por variables de entorno (nunca en el repo):
 *   SMTP_HOST      ej. smtp.gmail.com
 *   SMTP_PUERTO    por defecto 465 (TLS implícito)
 *   SMTP_SEGURO    "no" para un servidor local de pruebas (sin TLS)
 *   SMTP_USUARIO   casilla completa, ej. tic@orangetech.com.ar
 *   SMTP_CLAVE     contraseña de aplicación (Gmail: contraseña de app, no la de la cuenta)
 *   MAIL_DE        remitente (por defecto = SMTP_USUARIO)
 *   MAIL_PARA      destinatarios separados por coma
 *
 * Si falta configuración, NO falla y NO frena la confirmación: simplemente
 * no manda el aviso (la confirmación ya quedó guardada en datos/rsvp.json).
 */
import { connect as tlsConnect } from 'node:tls'
import { connect as netConnect } from 'node:net'
import { randomBytes } from 'node:crypto'

function abrirSocket(host, port, seguro) {
  return new Promise((resolve, reject) => {
    const socket = seguro
      ? tlsConnect({ host, port, servername: host }, () => resolve(socket))
      : netConnect({ host, port }, () => resolve(socket))
    socket.once('error', reject)
  })
}

function conversacion(socket) {
  let buf = ''
  let acum = []
  const listas = []
  const esperando = []

  function entregar(r) {
    if (esperando.length) esperando.shift()(r)
    else listas.push(r)
  }

  socket.setEncoding('utf8')
  socket.on('data', (trozo) => {
    buf += trozo
    let i
    while ((i = buf.indexOf('\n')) !== -1) {
      const linea = buf.slice(0, i).replace(/\r$/, '')
      buf = buf.slice(i + 1)
      acum.push(linea)
      // La última línea de una respuesta SMTP es "NNN texto" (espacio tras el código).
      if (/^\d{3}(?: |$)/.test(linea)) {
        entregar({ codigo: Number(linea.slice(0, 3)), lineas: acum })
        acum = []
      }
    }
  })

  return {
    leer: () =>
      listas.length ? Promise.resolve(listas.shift()) : new Promise((r) => esperando.push(r)),
    escribir: (texto) => socket.write(texto + '\r\n'),
  }
}

function codificarAsunto(texto) {
  return `=?UTF-8?B?${Buffer.from(texto, 'utf8').toString('base64')}?=`
}

function armarMensaje({ de, para, asunto, cuerpo, fecha }) {
  const cabeceras = [
    `From: ${de}`,
    `To: ${para.join(', ')}`,
    `Subject: ${codificarAsunto(asunto)}`,
    `Date: ${fecha.toUTCString()}`,
    `Message-ID: <${randomBytes(8).toString('hex')}@xv-galaxia>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
  ]
  // Dot-stuffing (RFC 5321): toda línea que empiece con "." lleva otro punto.
  const cuerpoSeguro = cuerpo
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => (l.startsWith('.') ? '.' + l : l))
    .join('\r\n')
  return cabeceras.join('\r\n') + '\r\n\r\n' + cuerpoSeguro + '\r\n'
}

/** Manda el aviso de una confirmación. Nunca tira para arriba. */
export async function avisar({ nombre, apellido, estrellas }) {
  const host = process.env.SMTP_HOST
  const puerto = Number(process.env.SMTP_PUERTO || 465)
  const seguro = process.env.SMTP_SEGURO !== 'no'
  const usuario = process.env.SMTP_USUARIO
  const clave = process.env.SMTP_CLAVE
  const de = process.env.MAIL_DE || usuario
  const para = (process.env.MAIL_PARA || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (!host || !usuario || !clave || !para.length) {
    return { enviado: false, motivo: 'smtp sin configurar' }
  }

  let socket
  try {
    socket = await abrirSocket(host, puerto, seguro)
  } catch (err) {
    console.error('mail: no se pudo abrir el socket', err.message)
    return { enviado: false, motivo: 'sin conexión al smtp' }
  }

  socket.setTimeout(15_000, () => socket.destroy(new Error('timeout')))

  try {
    const c = conversacion(socket)
    const esperar = async (esperado) => {
      const r = await c.leer()
      if (!String(r.codigo).startsWith(String(esperado))) {
        throw new Error(`smtp: se esperaba ${esperado} y vino ${r.codigo} (${r.lineas.join(' | ')})`)
      }
      return r
    }

    await esperar(220)
    c.escribir('EHLO xv-galaxia')
    await esperar(250)
    c.escribir('AUTH LOGIN')
    await esperar(334)
    c.escribir(Buffer.from(usuario, 'utf8').toString('base64'))
    await esperar(334)
    c.escribir(Buffer.from(clave, 'utf8').toString('base64'))
    await esperar(235)
    c.escribir(`MAIL FROM:<${de}>`)
    await esperar(250)
    for (const destino of para) {
      c.escribir(`RCPT TO:<${destino}>`)
      await esperar(250)
    }
    c.escribir('DATA')
    await esperar(354)

    const asunto = `Confirmó: ${apellido}, ${nombre}`
    const cuerpo = [
      'Nueva confirmación en la invitación de Tiana.',
      '',
      `Confirmó: ${apellido}, ${nombre}`,
      `Fecha: ${new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}`,
      `Estrellas encendidas hasta ahora: ${estrellas}`,
      '',
      'Listado completo: https://galaxia-api.alejndrogcandia.online/admin (con la llave).',
    ].join('\n')

    c.escribir(armarMensaje({ de, para, asunto, cuerpo, fecha: new Date() }) + '\r\n.')
    await esperar(250)
    c.escribir('QUIT')
    socket.end()
    return { enviado: true }
  } catch (err) {
    console.error('mail: falló el envío:', err.message)
    socket.destroy()
    return { enviado: false, motivo: err.message }
  }
}
