import { createServerFn } from "@tanstack/react-start"

import { neon } from "@neondatabase/serverless"

import { loadTestimonial } from "@/content/testimonial"
import { photoData, readTestimonial } from "@/lib/testimonial"
import type { TestimonialAnswer, TestimonialRequest } from "@/lib/testimonial"
import { deletePhoto, putPhoto } from "@/server/photos"

/**
 * Where the form of `/testimonio` ends, and the only thing the site writes. A
 * testimonial arrives as `pending` in the `testimonials` table, which
 * `pnpm testimonials:setup` creates, and its photo in a private bucket. The
 * owner reads them with `pnpm testimonials` and nothing here publishes them.
 */

/** Testimonials kept in an hour: several full rooms, and not a script. */
const PER_HOUR = 200

/** Milliseconds the database has to answer; the form waits a little longer. */
const TIMEOUT_MS = 10_000

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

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
    const photo = sent.photo ? photoData(sent.photo) : null
    if (sent.photo && !photo) return { status: "photo" }

    const url = process.env.DATABASE_URL
    if (!url) return { status: "unavailable" }

    const key = `testimonials/${id}.jpg`
    let uploading = false
    try {
      // The sentence is ours, not the one in the request.
      const { consent } = await loadTestimonial(locale)
      const { quote, name, role } = testimonial
      const sql = neon(url, {
        fetchOptions: { signal: AbortSignal.timeout(TIMEOUT_MS) },
      })
      // The same id sent again, by a double tap or a retry, is the same row.
      const [{ stored, had_photo }] = await sql`
        with earlier as (
          select photo from testimonials where id = ${id}::uuid),
        added as (
          insert into testimonials (id, locale, quote, name, role, consent)
          select ${id}::uuid, ${locale}, ${quote}, ${name}, ${role}, ${consent}
           where (select count(*) from testimonials
                   where created_at > now() - interval '1 hour')
                 < ${PER_HOUR}::int
          on conflict (id) do nothing
          returning id)
        select exists (select 1 from added)
                 or exists (select 1 from earlier) as stored,
               exists (select 1 from earlier where photo is not null)
                 as had_photo`
      if (!stored) return { status: "limited" }

      if (photo) {
        uploading = true
        await putPhoto(key, Buffer.from(photo, "base64"))
        uploading = false
        await sql`update testimonials set photo = ${key}
                   where id = ${id}::uuid`
      } else if (had_photo) {
        // It was sent with one, the answer got lost, and they took it out.
        await sql`update testimonials set photo = null
                   where id = ${id}::uuid`
        await deletePhoto(key)
      }
      return { status: "ok" }
    } catch (error) {
      console.error("testimonials: one was not stored:", reasonOf(error))
      return { status: uploading ? "photo" : "failed" }
    }
  })
