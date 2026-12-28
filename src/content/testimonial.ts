import type { Locale, TestimonialContent } from "@/content/types"

/** Copy of `/testimonio`, in its own chunk: no other page loads it. */
export async function loadTestimonial(
  locale: Locale
): Promise<TestimonialContent> {
  if (locale === "en") {
    return (await import("./testimonial-en")).testimonialEn
  }
  return (await import("./testimonial-es")).testimonialEs
}
