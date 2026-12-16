/**
 * Tipos TypeScript para la aplicación
 */

export interface Event {
  title: string
  subtitle?: string
  subtitleHighlight?: boolean
  date: string
  time: string
  location: string
  type: string
  available: boolean
  availabilityText: string
  hasFlyer?: boolean
  flyerImage?: string
  flyerImageAlt?: string
  level?: string
  contactPhone?: string
  contactos?: { nombre: string; phone: string }[]  // varios contactos de WhatsApp, en orden (reemplaza a contactPhone)
  contactWhatsappOnly?: boolean  // mostrar solo icono WhatsApp, sin texto ni número
  tallerSlug?: string  // slug del taller en DB para inscripción
  tallerId?: string    // UUID del registro exacto en tabla talleres
  sede?: string        // ciudad/sede del taller (de sedes_sentir)
  fechaInicio?: string // YYYY-MM-DD — primer día del evento; usado como fallback si no hay fechaFin
  fechaFin?: string    // YYYY-MM-DD — último día del evento; si ya pasó se mueve automáticamente a Realizados
  cartelRegalo?: string // cartel destacado que se muestra solo en este evento
  inscripcionHasta?: string // YYYY-MM-DD — mantiene el evento en Próximos (inscripción abierta) hasta esta fecha aunque ya haya terminado
  sinInscripcion?: boolean  // muestra el botón de inscripción deshabilitado ("Inscripción no disponible")
}

export interface WrittenTestimonial {
  name: string
  image: string
}

export interface VideoTestimonial {
  name: string
  video: string
}

