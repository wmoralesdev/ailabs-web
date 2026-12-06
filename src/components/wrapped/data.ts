import type { Locale, WrappedContent } from "@/content/types"

/**
 * What one person's year looks like to the `/wrapped` stories, and the
 * helpers that read it. `src/server/recap.ts` builds it from the `recap_*`
 * tables with `buildWrapped`; everything else here is pure and runs in the
 * browser. Other people are only ever counted.
 */

/** The year `/wrapped` tells. */
export const WRAPPED_YEAR = 2026

/** One community event of the year. */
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
  /** People this person shared a room with there for the first time ever. */
  met: number
  /** The member who shared the most of this person's rooms was there too. */
  twin: boolean
}

export type WrappedData = {
  /** First name only, as the stories greet people; empty when unknown. */
  name: string
  year: number
  /** Events this person attended in the year. */
  events: number
  /** Distinct people who attended at least one of the same events that year. */
  people: number
  /** Share of the year's members with fewer events, 0 to 100. */
  ahead: number
  /** Rough value of the credits this person took home that year. */
  credits: WrappedCredits
  /**
   * How many of this person's events the member who shared the most of
   * them also attended. That member is never named, only counted.
   */
  twin: number
  /** This person's events of the year, in order. */
  mine: WrappedEvent[]
  /** Every community event of the year, in order. */
  days: WrappedDay[]
}

/* ---------- credits ---------- */

/**
 * Who a credit came from; Codex and OpenAI count as one, and the
 * buildathon's kit (several tools at once) as its own.
 */
export type WrappedTool =
  | "buildathon"
  | "openai"
  | "cursor"
  | "devin"
  | "elevenlabs"
  | "grok"
  | "notion"
  | "v0"

export type WrappedCredits = {
  /** US dollars, rounded. */
  total: number
  /** Largest first; `n` is how many events (or claimed codes) added up to it. */
  tools: Array<{ tool: WrappedTool; usd: number; n: number }>
}

/** One attendance or registration row of the year. */
export type CreditRow = {
  /** The event's name on Luma. */
  event: string
  attended: boolean
  /** The codes this row claimed. */
  codes: ReadonlyArray<{ p: string; c: number }>
  /** Every pool with a claimed code at the event, from anyone. */
  pools: ReadonlyArray<string>
}

/**
 * What one person took home from an event, read from its name (the owner's
 * figures). The buildathon's is everything given that day, from several
 * tools, so it stands as a kit of its own.
 */
const BY_NAME: ReadonlyArray<{
  pattern: RegExp
  tool: WrappedTool
  usd: number
}> = [
  { pattern: /buildathon/i, tool: "buildathon", usd: 550 },
  { pattern: /prompt to production/i, tool: "v0", usd: 10 },
  { pattern: /zero to agent/i, tool: "v0", usd: 30 },
  { pattern: /cursor/i, tool: "cursor", usd: 20 },
  { pattern: /devin/i, tool: "devin", usd: 20 },
  { pattern: /eleven/i, tool: "elevenlabs", usd: 22 },
  { pattern: /grok/i, tool: "grok", usd: 20 },
  { pattern: /notion/i, tool: "notion", usd: 60 },
]

/** Codex and OpenAI events gave one code of each pool they handed out. */
const OPENAI_NAME = /codex|openai|devday|astra/i
const OPENAI_POOLS = new Set(["CODEX", "OPENAI"])
const CODE_USD: Record<string, [WrappedTool, number]> = {
  CODEX: ["openai", 50],
  OPENAI: ["openai", 50],
  CURSOR: ["cursor", 20],
}

/**
 * Rough credit value of a person's year. Everyone in the room took the
 * event's credits home: its name says which; Codex and OpenAI events are
 * worth US$50 per pool they gave; an event whose name says nothing falls
 * back to the pools recorded there. Registrations without a check-in
 * count the codes they claimed.
 */
export function creditsOf(rows: ReadonlyArray<CreditRow>): WrappedCredits {
  const sums = new Map<WrappedTool, { usd: number; n: number }>()
  const add = (tool: WrappedTool, usd: number, n = 1) => {
    const sum = sums.get(tool) ?? { usd: 0, n: 0 }
    sums.set(tool, { usd: sum.usd + usd, n: sum.n + n })
  }
  for (const row of rows) {
    if (!row.attended) {
      for (const code of row.codes) {
        const rate = CODE_USD[code.p] as [WrappedTool, number] | undefined
        if (rate && code.c > 0) add(rate[0], rate[1] * code.c, code.c)
      }
      continue
    }
    const named = BY_NAME.find((r) => r.pattern.test(row.event))
    if (named) {
      add(named.tool, named.usd)
      continue
    }
    const openai = row.pools.filter((pool) => OPENAI_POOLS.has(pool)).length
    if (openai > 0 || OPENAI_NAME.test(row.event)) {
      add("openai", 50 * Math.max(1, openai))
    } else if (row.pools.includes("CURSOR")) {
      add("cursor", 20)
    }
  }
  const tools = [...sums.entries()]
    .map(([tool, sum]) => ({ tool, usd: Math.round(sum.usd), n: sum.n }))
    .filter((t) => t.usd > 0)
    .sort((x, y) => y.usd - x.usd)
  return { total: tools.reduce((sum, t) => sum + t.usd, 0), tools }
}

/* ---------- from the tables ---------- */

export type WrappedRows = {
  name: string | null
  year: number
  /** Every dated event this person attended, any year, SV dates. */
  mine: ReadonlyArray<{
    id: string
    name: string
    attendees: number
    date: string
  }>
  /** For each event, the people first met there (first shared event ever). */
  firsts: ReadonlyArray<{ id: string; met: number }>
  /** Distinct people in this person's rooms during the year. */
  people: number
  /** The community's events of the year with someone checked in. */
  community: ReadonlyArray<{ id: string; date: string }>
  /** Members of the year with fewer events than this person, and all of them. */
  rank: { below: number; members: number }
  /** This person's attendance rows of the year, with their codes. */
  credits: ReadonlyArray<CreditRow>
  /**
   * This person's events of the year that the member who shared the most
   * of them also attended; only the event ids, never who.
   */
  twin: ReadonlyArray<{ id: string }>
}

/** Event names as Luma has them, minus emoji the import turned into "?". */
export const cleanName = (name: string) =>
  name
    .replace(/\?{2,}/g, "")
    .replace(/\s{2,}/g, " ")
    .trim()

const byDate = <T extends { date: string }>(a: T, b: T) =>
  a.date.localeCompare(b.date)

/** The year's stories from what the tables return for one person. */
export function buildWrapped(rows: WrappedRows): WrappedData {
  const inYear = (date: string) => date.startsWith(`${rows.year}-`)
  const met = new Map(rows.firsts.map((f) => [f.id, f.met]))
  const mine = rows.mine.filter((e) => inYear(e.date)).sort(byDate)
  const ids = new Set(mine.map((e) => e.id))
  const twin = new Set(rows.twin.map((e) => e.id).filter((id) => ids.has(id)))
  // An event of this person's always counts for the community too.
  const listed = new Set(rows.community.map((e) => e.id))
  const days = [
    ...rows.community.filter((e) => inYear(e.date)),
    ...mine.filter((e) => !listed.has(e.id)),
  ]
    .sort(byDate)
    .map((e) => ({ date: e.date, mine: ids.has(e.id) }))
  return {
    name: (rows.name ?? "").trim().split(/\s+/)[0] ?? "",
    year: rows.year,
    events: mine.length,
    people: rows.people,
    ahead:
      rows.rank.members > 0
        ? Math.floor((rows.rank.below / rows.rank.members) * 100)
        : 0,
    credits: creditsOf(rows.credits),
    twin: twin.size,
    mine: mine.map((e) => ({
      date: e.date,
      name: cleanName(e.name),
      attendees: e.attendees,
      met: met.get(e.id) ?? 0,
      twin: twin.has(e.id),
    })),
    days,
  }
}

/* ---------- months ---------- */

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
  return monthsOf(data).reduce<WrappedMonth | null>(
    (top, m) => (m.mine > (top?.mine ?? 0) ? m : top),
    null
  )
}

/** The months' middle count of this person's events, rounded. */
export function typicalMonth(data: WrappedData) {
  const counts = monthsOf(data)
    .map((m) => m.mine)
    .sort((a, b) => a - b)
  return Math.round((counts[5] + counts[6]) / 2)
}

/* ---------- rooms ---------- */

/** The events where this person met the most new people, most first. */
export const topRooms = (data: WrappedData, n = 3) =>
  [...data.mine]
    .filter((e) => e.met > 0)
    .sort((a, b) => b.met - a.met)
    .slice(0, n)

/* ---------- weekdays ---------- */

const dayNumber = (date: string) =>
  Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10))
  ) / 86_400_000

/** 0 for Monday, 6 for Sunday. */
export const weekdayOf = (date: string) => (dayNumber(date) + 3) % 7

export type WrappedWeekday = {
  /** 0 for Monday. */
  day: number
  community: number
  mine: number
}

export function weekdaysOf(data: WrappedData): WrappedWeekday[] {
  const days = Array.from({ length: 7 }, (_, day) => ({
    day,
    community: 0,
    mine: 0,
  }))
  for (const d of data.days) {
    const w = days[weekdayOf(d.date)]
    w.community += 1
    if (d.mine) w.mine += 1
  }
  return days
}

/** The weekday with the most of this person's events; the earliest on a tie. */
export function favoriteDay(data: WrappedData): WrappedWeekday | null {
  return weekdaysOf(data).reduce<WrappedWeekday | null>(
    (top, d) => (d.mine > (top?.mine ?? 0) ? d : top),
    null
  )
}

/**
 * A weekday worth a story: three events or more, and one day ahead of the
 * rest with at least two of them.
 */
export function ownedDay(data: WrappedData): WrappedWeekday | null {
  if (data.events < 3) return null
  const sorted = weekdaysOf(data).sort((a, b) => b.mine - a.mine)
  return sorted[0].mine >= 2 && sorted[0].mine > sorted[1].mine
    ? sorted[0]
    : null
}

/* ---------- streak ---------- */

export type Streak = {
  /** Weeks in a row with at least one event. */
  weeks: number
  first: string
  last: string
  /** The weekday (0 for Monday) every event of the streak fell on, if they all did. */
  weekday: number | null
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
  const days = new Set(run.map((e) => weekdayOf(e.date)))
  const first = run[0].date
  const last = run[run.length - 1].date
  return {
    weeks: week(last) - week(first) + 1,
    first,
    last,
    weekday: days.size === 1 ? weekdayOf(first) : null,
  }
}

/* ---------- words ---------- */

const TAG: Record<Locale, string> = { es: "es-SV", en: "en-US" }

/** Names and numbers in the visitor's language. */
export function formats(locale: Locale) {
  const tag = TAG[locale]
  const utc = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag, { ...options, timeZone: "UTC" })
  const month = utc({ month: "long" })
  const monthShort = utc({ month: "short" })
  const monthNarrow = utc({ month: "narrow" })
  const weekday = utc({ weekday: "long" })
  const weekdayShort = utc({ weekday: "short" })
  const number = new Intl.NumberFormat(tag)
  const inMonth = (m: number) => Date.UTC(2026, m, 15)
  // 5 January 2026 was a Monday.
  const onDay = (d: number) => Date.UTC(2026, 0, 5 + d)
  const monthOf = (date: string) =>
    month.format(inMonth(Number(date.slice(5, 7)) - 1))
  const dayOf = (date: string) => Number(date.slice(8, 10))
  return {
    count: (n: number) => number.format(n),
    month: (m: number) => month.format(inMonth(m)),
    monthShort: (m: number) => monthShort.format(inMonth(m)).replace(".", ""),
    monthLetter: (m: number) => monthNarrow.format(inMonth(m)).toUpperCase(),
    weekday: (d: number) => weekday.format(onDay(d)),
    weekdayShort: (d: number) => weekdayShort.format(onDay(d)).replace(".", ""),
    /** "sábado 17 de octubre" or "Saturday, October 17". */
    date: (date: string) => {
      const day = weekday.format(onDay(weekdayOf(date)))
      return locale === "en"
        ? `${day}, ${monthOf(date)} ${dayOf(date)}`
        : `${day} ${dayOf(date)} de ${monthOf(date)}`
    },
    /** "17 OCT", for tickets. */
    stub: (date: string) =>
      `${dayOf(date)} ${monthShort
        .format(inMonth(Number(date.slice(5, 7)) - 1))
        .replace(".", "")
        .toUpperCase()}`,
    /** "8 al 29 de agosto" or "August 8 to 29", across months too. */
    span: (first: string, last: string) => {
      const same = monthOf(first) === monthOf(last)
      if (locale === "en") {
        return same
          ? `${monthOf(first)} ${dayOf(first)} to ${dayOf(last)}`
          : `${monthOf(first)} ${dayOf(first)} to ${monthOf(last)} ${dayOf(last)}`
      }
      return same
        ? `${dayOf(first)} al ${dayOf(last)} de ${monthOf(last)}`
        : `${dayOf(first)} de ${monthOf(first)} al ${dayOf(last)} de ${monthOf(last)}`
    },
  }
}

export type Formats = ReturnType<typeof formats>

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Puts values into a content template's `{placeholders}`. */
export function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}

/* ---------- what a year has enough for ---------- */

/** Three weeks in a row or more; two is not a streak worth a page. */
export const hasStreak = (data: WrappedData) =>
  (bestStreak(data)?.weeks ?? 0) >= 3

/** A month with two events or more stands out; one event a month does not. */
export const hasMonth = (data: WrappedData) =>
  (busiestMonth(data)?.mine ?? 0) >= 2

/** Someone who shared three of this person's rooms or more. */
export const hasTwin = (data: WrappedData) => data.twin >= 3

/* ---------- the summary ---------- */

/**
 * Who this person was in the community this year, for the summary's
 * headline: the first rule that fits, or null for the plain title.
 */
export function identityOf(
  data: WrappedData,
  copy: WrappedContent
): string | null {
  const id = copy.summary.identity
  if (data.events === 1) return id.first
  if ((bestStreak(data)?.weeks ?? 0) >= 4) return id.streak
  const day = ownedDay(data)
  if (day) return fill(id.day, { days: copy.days[day.day] })
  if (data.ahead >= 90) return id.regular
  return null
}

/**
 * The summary's ledger: the year's figures with their labels, values as
 * they are set. Only figures that had a story of their own, four at most.
 */
export function summaryFigures(
  data: WrappedData,
  copy: WrappedContent,
  f: Formats
): Array<{ value: string; label: string }> {
  const s = copy.summary
  const streak = hasStreak(data) ? bestStreak(data) : null
  const day = ownedDay(data)
  const month = hasMonth(data) ? busiestMonth(data) : null
  return [
    {
      value: f.count(data.events),
      label: data.events === 1 ? s.eventsOne : s.events,
    },
    {
      value: data.people > 0 ? f.count(data.people) : "",
      label: data.people === 1 ? s.peopleOne : s.people,
    },
    { value: streak ? f.count(streak.weeks) : "", label: s.streak },
    { value: day ? f.weekday(day.day) : "", label: s.day },
    { value: month ? f.month(month.month) : "", label: s.month },
  ]
    .filter((fig) => fig.value !== "")
    .slice(0, 4)
}

/* ---------- lines shared by the stories and their images ---------- */

/** The cover's greeting, by name when there is one. */
export const coverHeadline = (data: WrappedData, copy: WrappedContent) =>
  data.name
    ? fill(copy.cover.headline, { name: data.name, year: data.year })
    : fill(copy.cover.headlineAnon, { year: data.year })

/** From the first month to the last, then the rank when it is worth saying. */
export function eventsLine(
  data: WrappedData,
  copy: WrappedContent,
  f: Formats
) {
  const first = Number(data.mine[0].date.slice(5, 7)) - 1
  const last = Number(data.mine[data.mine.length - 1].date.slice(5, 7)) - 1
  const span =
    first === last
      ? fill(copy.events.lineSame, { month: f.month(first) })
      : capitalize(
          fill(copy.events.line, { first: f.month(first), last: f.month(last) })
        )
  const rank =
    data.events >= 3 && data.ahead >= 50
      ? ` ${fill(copy.events.rank, { pct: data.ahead })}`
      : ""
  return `${span}${rank}`
}

/** The busiest month's headline and the line that puts it in context. */
export function monthLines(
  data: WrappedData,
  copy: WrappedContent,
  f: Formats
) {
  const best = busiestMonth(data)
  if (!best) return null
  const month = f.month(best.month)
  const typical = typicalMonth(data)
  return {
    headline: capitalize(fill(copy.month.headline, { month })),
    line: fill(typical > 0 ? copy.month.line : copy.month.lineQuiet, {
      n: best.mine,
      month,
      typical,
    }),
  }
}

/** The streak's line: its span, and the weekday when every event shared one. */
export function streakLine(streak: Streak, copy: WrappedContent, f: Formats) {
  const span = f.span(streak.first, streak.last)
  return streak.weekday === null
    ? fill(copy.streak.lineAny, { span })
    : fill(copy.streak.line, { span, day: f.weekday(streak.weekday) })
}
