import type { TestimonialContent } from "./types"

/**
 * Copy of `/testimonio`. The `consent` sentence is stored with each
 * testimonial, so changing it only changes what the next people agree to.
 */
export const testimonialEs: TestimonialContent = {
  metaTitle: "Contanos cómo te fue",
  metaDescription:
    "Dejá tu testimonio de un evento, un taller o un proyecto con Ai Labs. Toma dos minutos y lo leemos antes de publicarlo en el sitio.",
  eventMetaTitle: "{event}: contanos cómo te fue",
  headline: "Contanos cómo te fue",
  lead: "Si estuviste en un evento, un taller o un proyecto con nosotros, tu experiencia ayuda a otra persona a decidirse. Toma dos minutos.",
  eventLabel: "¿En cuál estuviste?",
  eventPlaceholder: "Elegí una opción",
  otherEvent: "Otro evento o taller",
  companyWork: "Un proyecto o capacitación en mi empresa",
  quoteLabel: "Tu experiencia",
  quoteHint:
    "Qué querías resolver, qué te llevaste y qué cambió después, con tus palabras.",
  quoteCount: {
    empty: "Entre {min} y {max} caracteres",
    short: "{n} de {min} como mínimo",
    ok: "{n} de {max}",
    long: "{n} de {max}, recortalo un poco",
  },
  nameLabel: "Nombre y apellido",
  roleLabel: "¿A qué te dedicás?",
  roleHint: "Sale junto a tu nombre. Por ejemplo, gerente de ventas.",
  emailLabel: "Correo",
  emailHint: "No se publica. Lo usamos solo si hay que corregir algo con vos.",
  linkedinLabel: "LinkedIn (opcional)",
  linkedinHint:
    "Nos ayuda a confirmar quién escribe. No lo publicamos sin preguntarte.",
  consent:
    "Soy mayor de edad y acepto que Ai Labs publique este texto, con mi nombre y a qué me dedico, en su sitio y sus redes. Puedo pedir que lo cambien o lo quiten cuando quiera.",
  submit: "Enviar testimonio",
  submitting: "Enviando",
  problems: {
    missing: "Falta este dato.",
    event: "Decinos en cuál estuviste.",
    short: "Escribí al menos {min} caracteres.",
    long: "Tiene que caber en {max} caracteres.",
    email: "Revisá el correo.",
    linkedin:
      "Pegá el enlace de tu perfil, como linkedin.com/in/tu-nombre, o dejalo vacío.",
    consent: "Necesitamos tu permiso para publicarlo.",
  },
  failures: {
    failed: "No se pudo enviar. Lo que escribiste sigue aquí; probá de nuevo.",
    unavailable:
      "Ahora mismo no podemos recibir testimonios. Guardá tu texto y probá más tarde.",
    limitedByEmail:
      "Hoy ya recibimos tres testimonios con este correo. Guardá tu texto y probá mañana.",
    limitedByTotal:
      "Nos están llegando muchos a la vez. Guardá tu texto y probá en una hora.",
  },
  posterInvite: "Escribí y miralo aquí",
  posterName: "Tu nombre",
  posterRole: "A qué te dedicás",
  sentTitle: "Gracias, {name}",
  sentBody:
    "Ya lo recibimos. Lo leemos antes de publicarlo y, si hay que corregir algo, te escribimos a {email}.",
  sentCta: "Ver eventos",
}
