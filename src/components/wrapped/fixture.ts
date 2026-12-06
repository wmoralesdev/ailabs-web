import type { WrappedCredits, WrappedData, WrappedEvent } from "./data"

/**
 * Made-up members for reviewing `/wrapped` in `vite dev` without community
 * data: a regular with fourteen events and a first-timer with one.
 */

/** The regular's events that their most frequent companion also attended. */
const TWIN = new Set([
  "01-29",
  "03-14",
  "05-16",
  "08-08",
  "08-15",
  "08-29",
  "10-17",
  "10-31",
  "11-21",
])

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
  twin: TWIN.has(day),
}))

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

const year = (mine: WrappedEvent[]) => {
  const dates = new Set(mine.map((e) => e.date))
  return COMMUNITY.map((date) => ({ date, mine: dates.has(date) }))
}

const REGULAR_CREDITS: WrappedCredits = {
  total: 802,
  tools: [
    { tool: "buildathon", usd: 550, n: 1 },
    { tool: "openai", usd: 150, n: 3 },
    { tool: "cursor", usd: 60, n: 3 },
    { tool: "elevenlabs", usd: 22, n: 1 },
    { tool: "devin", usd: 20, n: 1 },
  ],
}

export const FIXTURE: WrappedData = {
  name: "Sofía",
  year: 2026,
  events: MINE.length,
  people: MINE.reduce((sum, e) => sum + e.met, 0) + 64,
  ahead: 97,
  credits: REGULAR_CREDITS,
  twin: TWIN.size,
  mine: MINE,
  days: year(MINE),
}

const ONE: WrappedEvent[] = [
  {
    date: "2026-10-17",
    name: "Codex Hackathon",
    attendees: 140,
    met: 139,
    twin: false,
  },
]

export const FIXTURE_ONE: WrappedData = {
  name: "Diego",
  year: 2026,
  events: 1,
  people: 139,
  ahead: 0,
  credits: { total: 100, tools: [{ tool: "openai", usd: 100, n: 1 }] },
  twin: 0,
  mine: ONE,
  days: year(ONE),
}
