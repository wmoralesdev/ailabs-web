import type { TestimonialContent } from "./types"

/**
 * Copy of `/testimonio`. The `consent` sentence is stored with each
 * testimonial, so changing it only changes what the next people agree to.
 */
export const testimonialEs: TestimonialContent = {
  metaTitle: "¿Qué te llevaste del taller?",
  metaDescription:
    "Contanos en una o dos frases qué te llevaste de un taller de Ai Labs. Podés agregar tu foto, y lo leemos antes de publicarlo en el sitio.",
  headline: "¿Qué te llevaste del taller?",
  lead: "Una o dos frases bastan. Si ya lo usás en tu trabajo, contanos en qué.",
  count: "{n} de {max}",
  photoLabel: "Foto (opcional)",
  photoAlt: "Tu foto, ya agregada",
  photoRemove: "Quitar",
  nameLabel: "Nombre y apellido",
  roleLabel: "¿A qué te dedicás?",
  rolePlaceholder: "Cargo y empresa",
  consent:
    "Soy mayor de edad y acepto que Ai Labs publique lo que puse aquí, foto incluida, en su sitio y sus redes. Puedo pedir que lo quiten cuando quiera.",
  submit: "Enviar testimonio",
  submitting: "Enviando",
  problems: {
    missing: "Falta este dato.",
    short: "Escribí al menos {min} caracteres.",
    long: "Tiene que caber en {max} caracteres.",
    photo: "No pudimos abrir esa foto. Probá con otra.",
    consent: "Necesitamos tu permiso para publicarlo.",
  },
  failures: {
    failed: "No se pudo enviar. Lo que escribiste sigue aquí; probá de nuevo.",
    photo:
      "No se pudo guardar la foto. Probá de nuevo, o quitala y enviá solo el texto.",
    unavailable:
      "Ahora mismo no podemos recibir testimonios. Guardá tu texto y probá más tarde.",
    limited:
      "Nos están llegando muchos a la vez. Guardá tu texto y probá en una hora.",
  },
  posterInvite: "Escribí y miralo aquí",
  posterName: "Tu nombre",
  posterRole: "A qué te dedicás",
  sentTitle: "Gracias, {name}",
  sentBody:
    "Lo leemos antes de publicarlo. Si después querés cambiarlo o quitarlo, escribile a quien te pasó el enlace.",
  sentCta: "Ver eventos",
}
