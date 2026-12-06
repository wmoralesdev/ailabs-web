/**
 * What one person's year looks like to the `/wrapped` stories. Everything
 * here can be computed from the `recap_*` tables `src/server/recap.ts`
 * already reads; until a concept is chosen the stories run on the fixture
 * below, so no community data is needed to review them.
 */
export type WrappedDay = {
  /** ISO date, `yyyy-mm-dd`, in El Salvador time. */
  date: string
  /** This person attended. */
  mine: boolean
}

/** One event this person attended. */
export type WrappedEvent = {
  /** ISO date, `yyyy-mm-dd`, in El Salvador time. */
  date: string
  /** The event's public name on Luma. */
  name: string
  /** Everyone who checked in. */
  attendees: number
  /** People this person shared a room with for the first time there. */
  met: number
}

export type WrappedData = {
  /** First name only, as the stories greet people. */
  name: string
  year: number
  /** Events this person attended. */
  events: number
  /** Distinct people who attended at least one of the same events. */
  people: number
  /** Most events shared with one same person. */
  closest: number
  /** This person's events, in order; their `met` adds up to `people`. */
  mine: WrappedEvent[]
  /** Every community event day of the year, in order. */
  days: WrappedDay[]
}

export type WrappedMonth = {
  /** 0 to 11. */
  month: number
  community: number
  mine: number
}

export function monthsOf(data: WrappedData): WrappedMonth[] {
  const months = Array.from({ length: 12 }, (_, month) => ({
    month,
    community: 0,
    mine: 0,
  }))
  for (const day of data.days) {
    const m = months[Number(day.date.slice(5, 7)) - 1]
    m.community += 1
    if (day.mine) m.mine += 1
  }
  return months
}

/** The month with the most of this person's events; the earliest on a tie. */
export function busiestMonth(data: WrappedData): WrappedMonth | null {
  const best = monthsOf(data).reduce<WrappedMonth | null>(
    (top, m) => (m.mine > (top?.mine ?? 0) ? m : top),
    null
  )
  return best
}

const monthName = new Intl.DateTimeFormat("es-SV", {
  month: "long",
  timeZone: "UTC",
})
const monthInitial = new Intl.DateTimeFormat("es-SV", {
  month: "narrow",
  timeZone: "UTC",
})

export const monthLabel = (month: number, year = 2026) =>
  monthName.format(Date.UTC(year, month, 15))
export const monthLetter = (month: number, year = 2026) =>
  monthInitial.format(Date.UTC(year, month, 15)).toUpperCase()

export const formatCount = (n: number) =>
  new Intl.NumberFormat("es-SV").format(n)

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The months' middle count of this person's events, rounded. */
export function typicalMonth(data: WrappedData) {
  const counts = monthsOf(data)
    .map((m) => m.mine)
    .sort((a, b) => a - b)
  return Math.round((counts[5] + counts[6]) / 2)
}

/** The events where this person met the most people, most first. */
export const topRooms = (data: WrappedData, n = 5) =>
  [...data.mine].sort((a, b) => b.met - a.met).slice(0, n)

const dayNumber = (date: string) =>
  Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10))
  ) / 86_400_000

/** 0 for Monday. */
const weekday = (date: string) => (dayNumber(date) + 3) % 7

const WEEKDAYS = [
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
  "domingo",
]

export type Streak = {
  /** Weeks in a row with at least one event. */
  weeks: number
  first: string
  last: string
  /** The weekday every event of the streak fell on, if they all did. */
  weekday: string | null
}

/** The longest run of consecutive weeks with an event; the earliest on a tie. */
export function bestStreak(data: WrappedData): Streak | null {
  const week = (date: string) => Math.floor((dayNumber(date) + 3) / 7)
  if (data.mine.length === 0) return null
  let best = { from: 0, to: 0 }
  let from = 0
  for (let i = 1; i < data.mine.length; i++) {
    if (week(data.mine[i].date) - week(data.mine[i - 1].date) > 1) from = i
    if (i - from > best.to - best.from) best = { from, to: i }
  }
  const run = data.mine.slice(best.from, best.to + 1)
  const days = new Set(run.map((e) => weekday(e.date)))
  const first = run[0].date
  const last = run[run.length - 1].date
  return {
    weeks: week(last) - week(first) + 1,
    first,
    last,
    weekday: days.size === 1 ? WEEKDAYS[weekday(first)] : null,
  }
}

/** "8 al 29 de agosto", or "28 de julio al 4 de agosto". */
export function spanLabel(first: string, last: string) {
  const day = (date: string) => Number(date.slice(8, 10))
  const month = (date: string) =>
    monthLabel(Number(date.slice(5, 7)) - 1, Number(date.slice(0, 4)))
  return month(first) === month(last)
    ? `${day(first)} al ${day(last)} de ${month(last)}`
    : `${day(first)} de ${month(first)} al ${day(last)} de ${month(last)}`
}

/* A made-up member, for reviewing the stories without community data. */
const MINE: WrappedEvent[] = (
  [
    ["01-29", "Cursor Meetup", 120, 22],
    ["02-19", "Codex Lab", 45, 9],
    ["03-14", "Hackatón de agentes", 160, 41],
    ["05-16", "Build Day", 60, 14],
    ["05-30", "ElevenLabs Lab", 38, 8],
    ["07-11", "Desayuno ejecutivo", 30, 6],
    ["08-08", "Notion Meetup", 85, 19],
    ["08-15", "Masterclass de IA", 110, 27],
    ["08-22", "Lab de agentes", 42, 10],
    ["08-29", "Demo Day", 200, 48],
    ["09-19", "Café y laptop", 25, 5],
    ["10-17", "Codex Hackathon", 140, 52],
    ["10-31", "Noche de demos", 70, 21],
    ["11-21", "Cursor Meetup", 130, 30],
  ] as const
).map(([day, name, attendees, met]) => ({
  date: `2026-${day}`,
  name,
  attendees,
  met,
}))
const MINE_DATES = new Set(MINE.map((e) => e.date))
const COMMUNITY = [
  "01-15 01-29",
  "02-07 02-19 02-26",
  "03-05 03-14 03-21 03-28",
  "04-09 04-18 04-25",
  "05-07 05-16 05-23 05-30",
  "06-06 06-18 06-27",
  "07-04 07-11 07-18 07-25",
  "08-01 08-08 08-15 08-22 08-29",
  "09-05 09-19 09-26",
  "10-03 10-10 10-17 10-24 10-31",
  "11-07 11-14 11-21 11-28",
  "12-05",
]
  .join(" ")
  .split(" ")
  .map((d) => `2026-${d}`)

export const FIXTURE: WrappedData = {
  name: "Sofía",
  year: 2026,
  events: MINE.length,
  people: MINE.reduce((sum, e) => sum + e.met, 0),
  closest: 9,
  mine: MINE,
  days: COMMUNITY.map((date) => ({ date, mine: MINE_DATES.has(date) })),
}
