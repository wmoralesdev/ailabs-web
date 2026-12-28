import { createServerFn } from "@tanstack/react-start"

import { neon } from "@neondatabase/serverless"

import type { Locale } from "@/content"
import { loadTestimonial } from "@/content/testimonial"
import { readTestimonial } from "@/lib/testimonial"
import type {
  Testimonial,
  TestimonialAnswer,
  TestimonialRequest,
} from "@/lib/testimonial"

/**
 * Where the form of `/testimonio` ends, and the only thing the site writes. A
 * testimonial arrives as `pending` in the `testimonials` table, which
 * `pnpm testimonials:setup` creates; the owner reads it with
 * `pnpm testimonials` and nothing here publishes it.
 */

/** Testimonials kept from one address in a day, and from everybody in an hour. */
const PER_EMAIL = 3
const PER_HOUR = 200

/** Milliseconds the database has to answer; the form waits a little longer. */
const TIMEOUT_MS = 10_000

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

type Row = Testimonial & { id: string; locale: Locale; consent: string }

/**
 * Inserts one row while its limits have room. The same id sent again, by a
 * double tap or a retry, is the row that is already there.
 */
async function store(
  url: string,
  row: Row
): Promise<"ok" | "limitedByEmail" | "limitedByTotal"> {
  const sql = neon(url)
  const [, [found]] = await sql.transaction(
    [
      // One at a time: two that arrive together would both count the same rows.
      sql`select pg_advisory_xact_lock(hashtext('testimonials'))`,
      sql`with room as (
            select count(*) filter (where email = ${row.email})
                     < ${PER_EMAIL}::int as by_email,
                   count(*) filter (where created_at > now() - interval '1 hour')
                     < ${PER_HOUR}::int as in_total
              from testimonials
             where created_at > now() - interval '24 hours'),
          added as (
            insert into testimonials
              (id, locale, event, quote, name, role, email, linkedin, consent)
            select ${row.id}::uuid, ${row.locale}, ${row.event}, ${row.quote},
                   ${row.name}, ${row.role}, ${row.email}, ${row.linkedin},
                   ${row.consent}
              from room
             where by_email and in_total
            on conflict (id) do nothing
            returning id)
          select by_email,
                 exists (select 1 from added)
                   or exists (select 1 from testimonials
                               where id = ${row.id}::uuid) as stored
            from room`,
    ],
    { fetchOptions: { signal: AbortSignal.timeout(TIMEOUT_MS) } }
  )
  if (found.stored) return "ok"
  return found.by_email ? "limitedByTotal" : "limitedByEmail"
}

/** The error's code or name. Never its message: Postgres quotes the row in it. */
function reasonOf(error: unknown): string {
  if (!(error instanceof Error)) return "unknown"
  return "code" in error && typeof error.code === "string"
    ? error.code
    : error.name
}

/**
 * Stores what the form sent. It always answers with a status, never with an
 * error, so nothing about the database reaches the browser.
 */
export const saveTestimonial = createServerFn({ method: "POST" })
  // The type is for the form. What arrives can be anything.
  .validator((request: TestimonialRequest): unknown => request)
  .handler(async ({ data }): Promise<TestimonialAnswer> => {
    const sent: Partial<Record<keyof TestimonialRequest, unknown>> =
      typeof data === "object" && data !== null ? data : {}
    // A bot gets the answer it expects, and nothing is stored.
    if (sent.asunto) return { status: "ok" }

    const { testimonial, problems } = readTestimonial(sent)
    if (!testimonial) return { status: "invalid", problems }

    const { id, locale } = sent
    if (typeof id !== "string" || !UUID.test(id)) return { status: "failed" }
    if (locale !== "es" && locale !== "en") return { status: "failed" }

    const url = process.env.DATABASE_URL
    if (!url) return { status: "unavailable" }
    try {
      // The sentence is ours, not the one in the request.
      const { consent } = await loadTestimonial(locale)
      return {
        status: await store(url, { ...testimonial, id, locale, consent }),
      }
    } catch (error) {
      console.error("testimonials: one was not stored:", reasonOf(error))
      return { status: "failed" }
    }
  })
