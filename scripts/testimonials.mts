/**
 * The testimonials people send from `/testimonio`, in the `testimonials` table
 * that `src/server/testimonials.ts` writes. It prints to the terminal only: the
 * rows carry emails and this repository is public, so they never go to a file.
 *
 *   pnpm testimonials:setup    # creates the table if it is missing
 *   pnpm testimonials          # prints the pending ones, oldest first
 *
 * Both need DATABASE_URL and say which database it is before touching it.
 */
import { NeonDbError, neon } from "@neondatabase/serverless"

import { eventPagesEs } from "../src/content/event-pages-es"
import { testimonialEs } from "../src/content/testimonial-es"
import { eventPageId } from "../src/lib/event-pages"
import { COMPANY_WORK, OTHER_EVENT } from "../src/lib/testimonial"

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL is not set")
console.log(`Database: ${new URL(url).hostname}\n`)
const sql = neon(url)

type Row = {
  id: string
  created_at: Date
  locale: string
  event: string
  quote: string
  name: string
  role: string
  email: string
  linkedin: string | null
  consent: string
}

async function setUp() {
  await sql.transaction([
    sql`create table if not exists testimonials (
      id uuid primary key,
      created_at timestamptz not null default now(),
      status text not null default 'pending'
        check (status in ('pending', 'approved', 'rejected')),
      locale text not null check (locale in ('es', 'en')),
      event text not null,
      quote text not null check (char_length(quote) between 40 and 500),
      name text not null check (char_length(name) between 2 and 80),
      role text not null check (char_length(role) between 2 and 100),
      email text not null check (char_length(email) <= 254),
      linkedin text check (linkedin like 'https://www.linkedin.com/in/%'),
      consent text not null
    )`,
    // The limits of the form count the last hour and the last day.
    sql`create index if not exists testimonials_created_at_idx
      on testimonials (created_at)`,
  ])
  const [{ total }] = await sql`select count(*)::int as total from testimonials`
  console.log(`The table testimonials is ready, with ${total} rows.`)
}

/** What the person answered to the first question, in words. */
function eventName(event: string) {
  if (event === OTHER_EVENT) return testimonialEs.otherEvent
  if (event === COMPANY_WORK) return testimonialEs.companyWork
  const id = eventPageId(event)
  return id ? eventPagesEs.pages[id].name : event
}

const when = new Intl.DateTimeFormat("es-SV", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/El_Salvador",
})

async function printPending() {
  const rows = (await sql`select * from testimonials
    where status = 'pending' order by created_at`) as Array<Row>
  console.log(`${rows.length} pending`)
  // The text, the name and the role stand alone, so they copy clean.
  for (const [index, row] of rows.entries()) {
    console.log(`
${"─".repeat(60)}
${index + 1}. ${eventName(row.event)}, ${when.format(row.created_at)} (${row.locale})

${row.quote}

${row.name}
${row.role}

Email:    ${row.email}
LinkedIn: ${row.linkedin ?? "none"}
Id:       ${row.id}
Agreed:   ${row.consent}`)
  }
}

try {
  await (process.argv[2] === "setup" ? setUp() : printPending())
} catch (error) {
  // Postgres for "there is no such table".
  if (!(error instanceof NeonDbError) || error.code !== "42P01") throw error
  console.error("There is no table yet. Create it: pnpm testimonials:setup")
  process.exitCode = 1
}
