import type { Locale } from "@/content"

export function upperFirst(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "Lunes 21 de diciembre", "Monday, December 21". */
export function longDate(date: Date, locale: Locale) {
  const text = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date)
  // Spanish reads the weekday and the date without the comma Intl adds.
  return upperFirst(locale === "es" ? text.replace(",", "") : text)
}

/** "10:00 a. m.", on its own. */
export function fullTime(start: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(start))
}

/** "10:00", under a heading that says which part of the day it is. */
export function shortTime(start: string) {
  const date = new Date(start)
  return `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`
}

/** "Diciembre 2026", or "Diciembre y enero" when the weeks cross a month. */
export function monthsLabel(first: Date, last: Date, locale: Locale) {
  const month = new Intl.DateTimeFormat(locale, { month: "long" })
  const same = first.getMonth() === last.getMonth()
  return {
    months: upperFirst(
      same
        ? month.format(first)
        : new Intl.ListFormat(locale).format([
            month.format(first),
            month.format(last),
          ])
    ),
    year: same ? String(last.getFullYear()) : undefined,
  }
}

/** "America/El_Salvador" as "El Salvador (GMT-6)". */
export function zoneLabel(timeZone: string, locale: Locale) {
  const city = (timeZone.split("/").pop() ?? timeZone).replaceAll("_", " ")
  try {
    const offset = new Intl.DateTimeFormat(locale, {
      timeZone,
      timeZoneName: "shortOffset",
    })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value
    return offset ? `${city} (${offset})` : city
  } catch {
    return city
  }
}
