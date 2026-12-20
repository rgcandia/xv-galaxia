import { useState, type FocusEvent } from 'react'
import { evento } from '../evento'
import {
  enviarRsvp,
  guardarConfirmacion,
  leerConfirmacion,
  type Asistencia,
  type Confirmacion as MiConfirmacion,
} from '../lib/api'

/**
 * E1 · Confirmación de asistencia ("Tu estrella").
 *
 * Pide sólo nombre, apellido y "¿venís? sí/no": nada de teléfono, mail ni
 * cantidad de pases (decisión 2026-12-20). El servidor guarda los nombres y
 * devuelve sólo el total de estrellas; acá se muestra el nombre que la persona
 * escribió (es su propio dispositivo) y el total.
 * Si la persona vuelve a entrar, recuerda su respuesta y deja cambiarla.
 */
export default function Confirmacion() {
  const sec = evento.secciones.estrella
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [trampa, setTrampa] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [mia, setMia] = useState<MiConfirmacion | null>(() => leerConfirmacion())
  const [editando, setEditando] = useState(false)
  const [estrellas, setEstrellas] = useState<number | null>(null)

  async function confirmar(asistencia: Asistencia) {
    const n = nombre.replace(/\s+/g, ' ').trim()
    const a = apellido.replace(/\s+/g, ' ').trim()
    if (n.length < 2 || a.length < 2) {
      setError('Escribí tu nombre y tu apellido (al menos 2 letras cada uno).')
      return
    }
    setEnviando(true)
    setError('')
    try {
      const r = await enviarRsvp({ nombre: n, apellido: a, asistencia, hp: trampa })
      const nueva: MiConfirmacion = { nombre: n, apellido: a, asistencia }
      guardarConfirmacion(nueva)
      setMia(nueva)
      setEditando(false)
      setEstrellas(r.estrellas)
    } catch {
      setError('No se pudo enviar. Revisá la conexión y probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  /* D-97 · Al enfocar un campo con el teclado abierto, el campo se centra en lo
     visible. Se espera ~250 ms porque el teclado tarda eso en abrir y recién
     ahí la altura visible (visualViewport) es la definitiva. */
  function alEnfocar(e: FocusEvent<HTMLInputElement>) {
    const campo = e.currentTarget
    window.setTimeout(() => {
      if (document.activeElement === campo) campo.scrollIntoView({ block: 'center' })
    }, 250)
  }

  function cambiar() {
    if (mia) {
      setNombre(mia.nombre)
      setApellido(mia.apellido)
    }
    setError('')
    setEditando(true)
  }

  const mostrandoForm = !mia || editando

  return (
    <div className="estrella-conf">
      {mostrandoForm ? (
        <form
          className="estrella-form"
          onSubmit={(e) => {
            e.preventDefault()
          }}
        >
          <p className="dato-chico">{sec.texto}</p>

          <label className="campo">
            <span>Nombre</span>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              onFocus={alEnfocar}
              autoComplete="given-name"
              autoCapitalize="words"
              maxLength={40}
              disabled={enviando}
              required
            />
          </label>

          <label className="campo">
            <span>Apellido</span>
            <input
              type="text"
              value={apellido}
              onChange={(e) => setApellido(e.target.value)}
              onFocus={alEnfocar}
              autoComplete="family-name"
              autoCapitalize="words"
              maxLength={40}
              disabled={enviando}
              required
            />
          </label>

          {/* Honeypot: invisible para personas, tentador para bots. */}
          <label className="trampa" aria-hidden="true">
            No completar
            <input
              type="text"
              value={trampa}
              onChange={(e) => setTrampa(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </label>

          <div className="respuestas">
            <button type="button" onClick={() => confirmar('si')} disabled={enviando}>
              {sec.si}
            </button>
            <button type="button" className="no" onClick={() => confirmar('no')} disabled={enviando}>
              {sec.no}
            </button>
          </div>

          {error && (
            <p className="dato-chico error" role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        <div className="estrella-eco" aria-live="polite">
          <p className="vestimenta">Listo, {mia!.nombre}.</p>
          <p className="dato-chico">
            {mia!.asistencia === 'si' ? sec.graciasSi : sec.graciasNo}
          </p>
          <p className="dato-chico">
            {mia!.nombre} {mia!.apellido} ·{' '}
            {mia!.asistencia === 'si' ? 'Sí, voy' : 'No puedo'}
          </p>
          {estrellas !== null && (
            <p className="dato-chico">
              {estrellas === 1 ? '1 estrella encendida' : `${estrellas} estrellas encendidas`}
            </p>
          )}
          <button type="button" className="cambiar" onClick={cambiar}>
            Cambiar respuesta
          </button>
        </div>
      )}
    </div>
  )
}
