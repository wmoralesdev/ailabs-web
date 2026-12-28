import type { Locale } from "@/content"
import { eventPageId } from "@/lib/event-pages"

/**
 * What a testimonial has to be. The form of `/testimonio` reads what was
 * written with `readTestimonial` before it sends anything, and the server reads
 * it again with the same function before it stores anything, so neither can
 * accept what the other refuses.
 */

/** Answers to the first question that are not an event with a page. */
export const OTHER_EVENT = "otro"
export const COMPANY_WORK = "empresa"

/** Characters allowed, counted as Postgres counts them: an emoji is not two. */
export const TESTIMONIAL_LIMITS = {
  quote: { min: 40, max: 500 },
  name: { min: 2, max: 80 },
  role: { min: 2, max: 100 },
} as const

/** An address longer than this cannot receive mail. */
const EMAIL_MAX = 254

/** Nobody writes this much in one field; the rest is not even looked at. */
const RAW_MAX = 10_000

export type TestimonialField =
  "event" | "quote" | "name" | "role" | "email" | "linkedin" | "consent"

export type TestimonialProblem = "missing" | "short" | "long" | "invalid"

/** What is wrong, by field, in the order the form asks for them. */
export type TestimonialProblems = Partial<
  Record<TestimonialField, TestimonialProblem>
>

/** A testimonial that passed, cleaned and ready to store. */
export type Testimonial = {
  /** The slug of an event page, `otro` or `empresa`. */
  event: string
  quote: string
  name: string
  role: string
  email: string
  linkedin: string | null
}

/** What the form sends. */
export type TestimonialRequest = Testimonial & {
  /** Made in the browser: sent twice, it is still the same row. */
  id: string
  locale: Locale
  consent: boolean
  /** Hidden from people, so whoever fills it in is a bot. */
  asunto: string
}

/** Why nothing was stored when it is not something the person wrote. */
export type TestimonialFailure =
  "failed" | "unavailable" | "limitedByEmail" | "limitedByTotal"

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

/** The same for a longer text, which keeps its line breaks. */
export function cleanText(text: string): string {
  return text
    .slice(0, RAW_MAX)
    .split(/\r\n|[\n\r\u0085\u2028\u2029]/)
    .map(cleanLine)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

/** How long a text is, by the same count as the limits. */
export function countCharacters(text: string): number {
  return [...text].length
}

export function isTestimonialEvent(value: string): boolean {
  return (
    value === OTHER_EVENT ||
    value === COMPANY_WORK ||
    eventPageId(value) !== undefined
  )
}

/**
 * What browsers accept in `type="email"`, once in lower case, plus a real
 * ending: without it `ana@example` and `ana@example.c` would pass.
 */
const EMAIL =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])$/

/**
 * The https address of a LinkedIn profile, however it was pasted (without
 * `https://`, from a country's site, with tracking behind it), or null for
 * anything that is not a person's profile there.
 */
function linkedinProfile(value: string): string | null {
  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`
    )
    if (!/^(?:[a-z0-9-]+\.)*linkedin\.com$/.test(url.hostname)) return null
    const [, slug] = /^\/in\/([^/]+)/i.exec(url.pathname) ?? []
    if (!slug) return null
    const name = decodeURIComponent(slug)
    // LinkedIn's own lengths, which also leave out `/in/me`.
    if (name.length < 3 || name.length > 100 || /[\s/]/.test(name)) return null
    return `https://www.linkedin.com/in/${encodeURIComponent(name)}`
  } catch {
    return null
  }
}

/**
 * Reads what was sent, whatever it is: a testimonial ready to store, or null
 * and what is wrong with each field.
 */
export function readTestimonial(
  input: Partial<Record<TestimonialField, unknown>>
): { testimonial: Testimonial | null; problems: TestimonialProblems } {
  const read = (field: TestimonialField, clean = cleanLine) => {
    const value = input[field]
    return typeof value === "string" ? clean(value) : ""
  }
  const problems: TestimonialProblems = {}

  const event = read("event")
  if (!isTestimonialEvent(event)) problems.event = "missing"

  const texts = {
    quote: read("quote", cleanText),
    name: read("name"),
    role: read("role"),
  }
  for (const field of ["quote", "name", "role"] as const) {
    const count = countCharacters(texts[field])
    const { min, max } = TESTIMONIAL_LIMITS[field]
    if (count === 0) problems[field] = "missing"
    else if (count < min) problems[field] = "short"
    else if (count > max) problems[field] = "long"
  }

  const email = read("email").toLowerCase()
  if (!email) problems.email = "missing"
  else if (email.length > EMAIL_MAX || !EMAIL.test(email)) {
    problems.email = "invalid"
  }

  const link = read("linkedin")
  const linkedin = link ? linkedinProfile(link) : null
  if (link && !linkedin) problems.linkedin = "invalid"

  if (input.consent !== true) problems.consent = "missing"

  const passed = Object.keys(problems).length === 0
  return {
    testimonial: passed ? { event, ...texts, email, linkedin } : null,
    problems,
  }
}
