/**
 * The testimonials people send from `/testimonio`, in the `testimonials` table
 * and the bucket that `src/server/testimonials.ts` writes. It prints to the
 * terminal only: this repository is public, so nothing goes to a file.
 *
 *   pnpm testimonials:setup          # creates the table if it is missing
 *   pnpm testimonials                # prints the pending ones, oldest first
 *   pnpm testimonials delete <id>    # deletes one and its photo, for good
 *
 * It needs DATABASE_URL, says which database it is before touching it, and
 * needs the four R2_* variables for the photos.
 */
import { neon } from "@neondatabase/serverless"

import { deletePhoto, photoLink } from "../src/server/photos"

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL is not set")
console.log(`Database: ${new URL(url).hostname}\n`)
const sql = neon(url)

type Row = {
  id: string
  created_at: Date
  locale: string
  quote: string
  name: string
  role: string
  photo: string | null
  consent: string
}

async function setUp() {
  await sql`create table if not exists testimonials (
    id uuid primary key,
    created_at timestamptz not null default now(),
    status text not null default 'pending'
      check (status in ('pending', 'approved', 'rejected')),
    locale text not null check (locale in ('es', 'en')),
    quote text not null check (char_length(quote) between 20 and 160),
    name text not null check (char_length(name) between 2 and 80),
    role text not null check (char_length(role) between 2 and 80),
    photo text,
    consent text not null
  )`
  const [{ total }] = await sql`select count(*)::int as total from testimonials`
  console.log(`The table testimonials is ready, with ${total} rows.`)
}

const when = new Intl.DateTimeFormat("es-SV", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/El_Salvador",
})

/** The photo's link. Without the keys the rest of the testimonial still reads. */
async function photoOf(key: string | null) {
  if (!key) return "none"
  try {
    return `${await photoLink(key)}\n        (this link works for an hour)`
  } catch {
    return "there is one, and the four R2_* variables are missing to open it"
  }
}

async function printPending() {
  const rows = (await sql`select * from testimonials
    where status = 'pending' order by created_at`) as Array<Row>
  console.log(`${rows.length} pending`)
  // The text, the name and the role stand alone, so they copy clean.
  for (const [index, row] of rows.entries()) {
    console.log(`
${"─".repeat(60)}
${index + 1}. ${when.format(row.created_at)} (${row.locale})

${row.quote}

${row.name}
${row.role}

Photo:  ${await photoOf(row.photo)}
Id:     ${row.id}
Agreed: ${row.consent}`)
  }
}

async function remove(id: string) {
  const [row] = (await sql`select name, photo from testimonials
    where id = ${id}::uuid`) as Array<Pick<Row, "name" | "photo">>
  if (!row) throw new Error(`There is no testimonial ${id}`)
  // The photo first: without its row nobody would know that it is there.
  if (row.photo) await deletePhoto(row.photo)
  await sql`delete from testimonials where id = ${id}::uuid`
  console.log(`Deleted the testimonial of ${row.name}.`)
}

/** What to do about the errors that have a remedy, by their code. */
const REMEDIES: Record<string, string> = {
  // Postgres for "there is no such table".
  "42P01": "There is no table yet. Create it: pnpm testimonials:setup",
  R2_UNSET:
    "Nothing was deleted: its photo needs the four R2_* variables in .env.",
}

const [command, id] = process.argv.slice(2)
try {
  if (command === "setup") await setUp()
  else if (command === "delete" && id) await remove(id)
  else if (!command) await printPending()
  else throw new Error("Use: pnpm testimonials [delete <id>]")
} catch (error) {
  const remedy = REMEDIES[(error as { code?: string }).code ?? ""]
  if (!remedy) throw error
  console.error(remedy)
  process.exitCode = 1
}
