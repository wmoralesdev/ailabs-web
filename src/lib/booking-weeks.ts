/**
 * The weeks the booker shows. It is a rolling window that opens on the first
 * week with times instead of a calendar month, so days that are already gone
 * never take up rows.
 */

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function firstOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

/** The Monday of a date's week. */
export function mondayOf(date: Date) {
  return addDays(date, -((date.getDay() + 6) % 7))
}

export function isWeekend(date: Date) {
  return date.getDay() === 0 || date.getDay() === 6
}

/** Names a month in the booker's cache. */
export function monthId(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`
}

export function monthFromId(id: string) {
  const [year, month] = id.split("-").map(Number)
  return new Date(year, month, 1)
}

/** `count` weeks of seven days, from a Monday. */
export function weeksFrom(monday: Date, count: number) {
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_day, day) => addDays(monday, week * 7 + day))
  )
}

export type DayPart = "morning" | "afternoon" | "evening"

/**
 * Splits a day's start times by the part of the day they fall in, in the
 * visitor's own time. Empty parts are left out.
 */
export function groupByDayPart(starts: ReadonlyArray<string>) {
  const parts: Record<DayPart, Array<string>> = {
    morning: [],
    afternoon: [],
    evening: [],
  }
  for (const start of starts) {
    const hour = new Date(start).getHours()
    parts[hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"].push(
      start
    )
  }
  return (["morning", "afternoon", "evening"] as const)
    .filter((part) => parts[part].length > 0)
    .map((part) => ({ part, starts: parts[part] }))
}
