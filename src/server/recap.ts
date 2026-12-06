import { auth, clerkClient } from "@clerk/tanstack-react-start/server"
import { createServerFn } from "@tanstack/react-start"

import { neon } from "@neondatabase/serverless"

import { WRAPPED_YEAR, buildWrapped } from "@/components/wrapped/data"
import type { WrappedData } from "@/components/wrapped/data"
import { isRecapEnabled } from "@/lib/recap-flag"

/**
 * The data behind `/wrapped`. `scripts/recap-build.mts` merges the Luma
 * guest lists with the Neon credit tables offline and
 * `scripts/recap-load.mts` loads the result into the `recap_*` tables. Each
 * request reads only the signed-in person's rows plus community counts;
 * nothing is written.
 */

function database() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL is not set")
  return neon(url)
}

const norm = (email: string) => email.trim().toLowerCase()

/**
 * The member behind the signed-in account, found by any of its verified
 * addresses (the one used on Luma may not be the primary).
 */
async function signedInMember(): Promise<
  { status: "ok"; email: string } | { status: "unauthenticated" | "not_found" }
> {
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) return { status: "unauthenticated" }
  const user = await clerkClient().users.getUser(userId)
  const emails = new Set(
    user.emailAddresses
      .filter((e) => e.verification?.status === "verified")
      .map((e) => norm(e.emailAddress))
  )
  if (emails.size === 0) return { status: "not_found" }
  const rows = await database()`select email from recap_people
    where email = any(${[...emails]}) limit 1`
  return rows.length === 0
    ? { status: "not_found" }
    : { status: "ok", email: rows[0].email as string }
}

/* ---------- the year in stories (/wrapped) ---------- */

export type WrappedResult =
  | { status: "ok"; data: WrappedData }
  | { status: "unauthenticated" | "not_found" | "no_events" | "unavailable" }

/**
 * One person's year: their events (dates in El Salvador time), the people
 * first met at each, how many people shared their rooms, and the
 * community's events of the year. Other people are only counted.
 */
async function loadWrapped(
  email: string,
  year = WRAPPED_YEAR
): Promise<WrappedResult> {
  const sql = database()
  const [person, mine, firsts, people, community, rank, credits, twin] =
    await sql.transaction(
      [
        sql`select name from recap_people where email = ${email}`,
        sql`select e.id, e.name, e.attendees,
                 to_char(e.start::timestamptz at time zone 'America/El_Salvador',
                         'YYYY-MM-DD') as date
            from recap_attendance a
            join recap_events e on e.id = a.event_id
           where a.email = ${email} and a.status = 'attended'
             and e.start is not null`,
        sql`with mine as (
            select e.id, e.start
              from recap_attendance a
              join recap_events e on e.id = a.event_id
             where a.email = ${email} and a.status = 'attended'
               and e.start is not null),
          firsts as (
            select distinct on (o.email) m.id
              from mine m
              join recap_attendance o
                on o.event_id = m.id and o.status = 'attended'
               and o.email <> ${email}
             order by o.email, m.start, m.id)
          select id, count(*)::int as met from firsts group by id`,
        sql`select count(distinct o.email)::int as n
            from recap_attendance a
            join recap_events e on e.id = a.event_id
            join recap_attendance o
              on o.event_id = a.event_id and o.status = 'attended'
             and o.email <> a.email
           where a.email = ${email} and a.status = 'attended'
             and extract(year from e.start::timestamptz
                         at time zone 'America/El_Salvador') = ${year}`,
        sql`select id,
                 to_char(start::timestamptz at time zone 'America/El_Salvador',
                         'YYYY-MM-DD') as date
            from recap_events
           where attendees > 0 and start is not null
             and extract(year from start::timestamptz
                         at time zone 'America/El_Salvador') = ${year}`,
        sql`with counts as (
            select a.email, count(*)::int as n
              from recap_attendance a
              join recap_events e on e.id = a.event_id
             where a.status = 'attended'
               and extract(year from e.start::timestamptz
                           at time zone 'America/El_Salvador') = ${year}
             group by a.email)
          select count(*) filter (
                   where n < coalesce(
                     (select n from counts where email = ${email}), 0))::int
                   as below,
                 count(*)::int as members
            from counts`,
        sql`select e.name as event, a.status = 'attended' as attended,
                 a.credits as codes,
                 coalesce((
                   select array_agg(distinct c->>'p')
                     from recap_attendance o
                     cross join lateral jsonb_array_elements(o.credits::jsonb) c
                    where o.event_id = e.id and (c->>'c')::int > 0
                 ), '{}') as pools
            from recap_attendance a
            join recap_events e on e.id = a.event_id
           where a.email = ${email}
             and extract(year from e.start::timestamptz
                         at time zone 'America/El_Salvador') = ${year}`,
        // The member who shared the most of this person's rooms that year:
        // only which of this person's events they were at, never who.
        sql`with mine as (
            select a.event_id
              from recap_attendance a
              join recap_events e on e.id = a.event_id
             where a.email = ${email} and a.status = 'attended'
               and extract(year from e.start::timestamptz
                           at time zone 'America/El_Salvador') = ${year}),
          twin as (
            select o.email
              from mine m
              join recap_attendance o
                on o.event_id = m.event_id and o.status = 'attended'
               and o.email <> ${email}
             group by o.email
             order by count(*) desc, o.email
             limit 1)
          select m.event_id as id
            from mine m
            join recap_attendance o
              on o.event_id = m.event_id and o.status = 'attended'
           where o.email = (select email from twin)`,
      ],
      { readOnly: true }
    )
  if (person.length === 0) return { status: "not_found" }
  const data = buildWrapped({
    name: (person[0].name as string | null) ?? null,
    year,
    mine: mine as Array<{
      id: string
      name: string
      attendees: number
      date: string
    }>,
    firsts: firsts as Array<{ id: string; met: number }>,
    people: (people[0]?.n as number | undefined) ?? 0,
    community: community as Array<{ id: string; date: string }>,
    rank: (rank[0] as { below: number; members: number } | undefined) ?? {
      below: 0,
      members: 0,
    },
    credits: (
      credits as Array<{
        event: string
        attended: boolean
        codes: Array<{ p: string; c: number }> | null
        pools: string[]
      }>
    ).map((row) => ({ ...row, codes: row.codes ?? [] })),
    twin: twin as Array<{ id: string }>,
  })
  return data.events === 0 ? { status: "no_events" } : { status: "ok", data }
}

/** The signed-in person's year, looked up by every verified address on their account. */
export const getMyWrapped = createServerFn({ method: "GET" }).handler(
  async (): Promise<WrappedResult> => {
    if (!isRecapEnabled()) return { status: "unavailable" }
    const member = await signedInMember()
    return member.status === "ok" ? loadWrapped(member.email) : member
  }
)

/**
 * Dev-only stand-in for the sign-in: the year of `RECAP_PREVIEW_EMAIL`, or
 * of the member with the most events that year. Outside `vite dev` it
 * answers "unavailable".
 */
export const getWrappedPreview = createServerFn({ method: "GET" }).handler(
  async (): Promise<WrappedResult> => {
    if (!import.meta.env.DEV || !isRecapEnabled() || !process.env.DATABASE_URL)
      return { status: "unavailable" }
    let email = process.env.RECAP_PREVIEW_EMAIL?.trim().toLowerCase()
    if (!email) {
      const rows = await database()`select a.email
          from recap_attendance a
          join recap_events e on e.id = a.event_id
         where a.status = 'attended' and e.start is not null
           and extract(year from e.start::timestamptz
                       at time zone 'America/El_Salvador') = ${WRAPPED_YEAR}
         group by a.email order by count(*) desc, a.email limit 1`
      email = rows[0]?.email as string | undefined
    }
    return email ? loadWrapped(email) : { status: "not_found" }
  }
)
