import type { Locale } from "@/content"

/**
 * What a testimonial has to be. The form of `/testimonio` reads what was
 * written with `readTestimonial` before it sends anything, and the server reads
 * it again with the same function before it stores anything, so neither can
 * accept what the other refuses.
 */

/**
 * Characters allowed, counted as Postgres counts them: an emoji is not two. The
 * text is one or two sentences on purpose: a longer one is not read on a page.
 */
export const TESTIMONIAL_LIMITS = {
  quote: { min: 20, max: 160 },
  name: { min: 2, max: 80 },
  role: { min: 2, max: 80 },
} as const

/** Nobody writes this much in one field; the rest is not even looked at. */
const RAW_MAX = 10_000

export type TestimonialText = keyof typeof TESTIMONIAL_LIMITS
export type TestimonialField = TestimonialText | "consent"
export type TestimonialProblem = "missing" | "short" | "long"

/** What is wrong, by field, in the order the form asks for them. */
export type TestimonialProblems = Partial<
  Record<TestimonialField, TestimonialProblem>
>

/** A testimonial that passed, cleaned and ready to store. */
export type Testimonial = Record<TestimonialText, string>

/** What the form sends. */
export type TestimonialRequest = Testimonial & {
  /** Made in the browser: sent twice, it is still the same row. */
  id: string
  locale: Locale
  /** What `readPhoto` made of the picture, or null without one. */
  photo: string | null
  consent: boolean
  /** Hidden from people, so whoever fills it in is a bot. */
  asunto: string
}

/** Why it was not stored when it is not something the person wrote. */
export type TestimonialFailure = "failed" | "photo" | "unavailable" | "limited"

export type TestimonialAnswer =
  | { status: "ok" }
  | { status: "invalid"; problems: TestimonialProblems }
  | { status: TestimonialFailure }

/**
 * Characters nobody sees: controls, halves of a broken emoji, direction and
 * zero-width marks. The joiner stays where it holds an emoji together.
 */
const UNSEEN =
  /\u200d(?!\p{Extended_Pictographic})|(?!\u200d)[\p{Cc}\p{Cf}\p{Cs}]/gu

/** One line, with single spaces and nothing invisible. */
export function cleanLine(text: string): string {
  return text
    .slice(0, RAW_MAX)
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .replace(UNSEEN, "")
    .replace(/ {2,}/g, " ")
    .trim()
}

/** How long a text is, by the same count as the limits. */
export function countCharacters(text: string): number {
  return [...text].length
}

/**
 * Reads what was sent, whatever it is: a testimonial ready to store, or null
 * and what is wrong with each field.
 */
export function readTestimonial(
  input: Partial<Record<TestimonialField, unknown>>
): { testimonial: Testimonial | null; problems: TestimonialProblems } {
  const read = (field: TestimonialText) => {
    const value = input[field]
    return typeof value === "string" ? cleanLine(value) : ""
  }
  const testimonial = {
    quote: read("quote"),
    name: read("name"),
    role: read("role"),
  }
  const problems: TestimonialProblems = {}
  for (const field of ["quote", "name", "role"] as const) {
    const count = countCharacters(testimonial[field])
    const { min, max } = TESTIMONIAL_LIMITS[field]
    if (count === 0) problems[field] = "missing"
    else if (count < min) problems[field] = "short"
    else if (count > max) problems[field] = "long"
  }
  if (input.consent !== true) problems.consent = "missing"

  const passed = Object.keys(problems).length === 0
  return { testimonial: passed ? testimonial : null, problems }
}

/** A JPEG in a data URL, which is all `readPhoto` makes. */
const PHOTO = /^data:image\/jpeg;base64,(\/9j\/[A-Za-z0-9+/]+={0,2})$/

/** Around 1 MB, three times what `readPhoto` aims for. */
const PHOTO_MAX = 1_400_000

/** The photo in base64, or null for anything that is not one of ours. */
export function photoData(value: unknown): string | null {
  if (typeof value !== "string" || value.length > PHOTO_MAX) return null
  return PHOTO.exec(value)?.[1] ?? null
}
