/**
 * Fuente única de verdad del evento (D-15).
 * Cambiar el nombre, la fecha o el lugar = editar SOLO este archivo.
 *
 * 🟡 PROVISIONAL: nombre y fecha pueden cambiar (pedido del usuario, 2026-11-21).
 * Cuando se confirmen, se actualiza acá y se borra el flag `provisional`.
 */
export const evento = {
  /** Nombre corto: el que va grande en la portada. */
  nombre: 'Tiana',
  /** Nombre completo (para el pie legal y el título de la página). */
  nombreCompleto: 'Tiana Anahí González Candia',

  /** Fecha del evento (ISO). D-106 · sábado 6 de febrero de 2027 (pedido del usuario, 2026-12-21). */
  fechaISO: '2027-02-06',
  /** Cómo se muestra la fecha en pantalla. D-109 · con el día de la semana (cae sábado). */
  fechaTexto: 'Sábado 6 de febrero',
  /** Año, separado para poder mostrarlo chico. */
  anio: '2027',

  /** Línea chica de arriba. */
  eyebrow: 'Mis 15',
  /** Título grande. S28 · Es una FRASE: va en dos o tres líneas, no en una. */
  titulo: 'Una noche en el cosmos',
  /** Texto del botón principal. */
  cargando: 'Preparando el viaje',
  cta: 'Iniciar viaje',

  /**
   * D-38 · El video va COMPLETO: dura 10,03 s y su audio es la parte más
   * dramática. Se dispara a 9,9 s y `onEnded` es la red por si el corte no
   * llega.
   * S25 · Por qué 9,9 y no 10: el final ya no pausa el video (`App.tsx`), así
   * que el corte tiene que llegar ANTES del último cuadro para que el zoom
   * final arranque con imagen viva. Si se cortara al final, el primer cuadro
   * del zoom ya sería el último frame, quieto.
   */
  corteVideoSegundos: 9.9,

  /* ─────────────────────────────────────────────────────────────
     🟡 DATOS INVENTADOS (placeholder). Cambiar acá y nada más.
     ───────────────────────────────────────────────────────────── */
  regalos: {
    /** Alias para transferencias (confirmado por el usuario, 2026-12-21). */
    alias: 'Mimi.Maffin',
    /** Titular de la cuenta. El rótulo («Titular») lo pone la pantalla, no este texto. */
    titular: 'Thian The GC',
  },

  /** Etapa 3 · secciones. */
  secciones: {
    nucleo: {
      nav: 'La cita',
      eyebrow: 'Núcleo',
      titulo: 'Cuándo y dónde',
      // 🟡 Hora y recepción: PROVISIONALES (D-108, pedido del usuario 2026-12-21:
      // "12 hs al mediodía, después lo cambiamos"). La recepción mantiene el
      // desfasaje de 30 min que ya tenía la versión anterior.
      hora: '12:00 hs',
      recepcion: 'Recepción desde las 11:30 hs',
      /* D2 · Lugar confirmado por el usuario (2026-12-20): la ficha de Google
         Maps "La Teresa Eventos" existe con esta dirección. El link de Maps que
         pasó el usuario tiene las coords caídas en Del Viso: cuando confirme el
         pin, se cambia `maps` por el link exacto del lugar. */
      lugar: 'La Teresa Eventos',
      direccion: 'Calle 237, B1629 Pilar Centro',
      maps: 'https://www.google.com/maps/search/?api=1&query=La+Teresa+Eventos%2C+Calle+237%2C+B1629+Pilar+Centro%2C+Buenos+Aires',
    },
    orbita: {
      nav: 'Qué me pongo',
      eyebrow: 'Órbita',
      titulo: 'Qué me pongo',
      /** D-107 · Elegante sport, cualquier color salvo azul noche y plateado
          (pedido del usuario, 2026-12-21; reemplaza la vestimenta libre de D-83). */
      estilo: 'Elegante sport',
      /** D-110 · Tiana usa los DOS colores reservados (azul noche y plateado).
          Primero lo que ella lleva, después el permiso: se lee amable y no
          suena a prohibición. */
      texto: 'Yo voy de azul noche y plateado. Elegí cualquier color, menos esos dos.',
    },
    senal: {
      nav: 'Un detalle',
      eyebrow: 'Señal',
      /** D-109 · El título afirma «Tu presencia es el regalo» y el texto sólo
          ofrece el alias: ya no se contradicen (antes el título pedía un regalo
          y la línea siguiente lo negaba). Redacción elegida por el usuario. */
      titulo: 'Tu presencia es el regalo',
      texto: 'Si querés sumar algo, te dejo mi alias:',
    },
    /** B1 · La banda sonora: cada invitado busca y suma un tema para el cumple
        (pedido del usuario, 2026-12-20). La búsqueda usa iTunes Search: gratis,
        sin cuenta y con 30 s de escucha dentro de la propia web (§4 del plan). */
    musica: {
      nav: 'La banda sonora',
      eyebrow: 'Banda sonora',
      titulo: 'Elegí un tema para escuchar en la fiesta',
      texto: 'Buscá la canción, escuchá un pedacito y sumala. Una por persona.',
      gracias: 'ya está en la lista.',
    },
    /** C · Cápsula del tiempo (2026-12-21): las fotos de Tiana de chica.
        D-116 · La sección se carga recién al entrar; fotos en /media/capsula/
        (WebP, ≤ 60 KB c/u). `pie` vacío = no se muestra pie. */
    capsula: {
      nav: 'La memoria',
      eyebrow: 'Cápsula del tiempo',
      titulo: 'Mi cápsula del tiempo',
      fotos: [
        { src: '/media/capsula/01.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/02.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/03.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/04.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/05.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/06.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/07.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/08.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/09.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/10.webp', alt: 'Tiana de chica', pie: '' },
        { src: '/media/capsula/11.webp', alt: 'Tiana hoy', pie: 'De acá vengo. Te espero el 6 de febrero.' },
      ],
    },
    /** E1 · Confirmación de asistencia (pedido del usuario, 2026-12-20).
        Se pide nombre y apellido, y sólo "¿venís? sí/no". Sin teléfono ni mail. */
    estrella: {
      nav: 'Tu estrella',
      eyebrow: 'Tu estrella',
      titulo: '¿Venís?',
      texto: 'Dejá tu nombre y apellido. Cada persona que confirma enciende una estrella.',
      si: 'Sí, voy',
      no: 'No puedo',
      graciasSi: 'Tu estrella ya está encendida.',
      graciasNo: 'Gracias por avisar.',
    },
    pie: 'Te espero para volar juntos.',
  },

  /** 🟡 true mientras los datos no estén confirmados. */
  provisional: true,
} as const
