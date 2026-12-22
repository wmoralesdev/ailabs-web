import type { LumaEvent } from "@/content/luma-events"

/**
 * Known events that ended stay exactly as they are, some were corrected by
 * hand. Upcoming ones follow what Luma says now, or go if Luma dropped them.
 * Newest first.
 */
export function mergeLumaEvents(
  known: ReadonlyArray<LumaEvent>,
  fetched: ReadonlyArray<LumaEvent>,
  now: Date
): Array<LumaEvent> {
  const ended = known.filter(
    (event) => new Date(event.endAt ?? event.startAt) < now
  )
  const endedIds = new Set(ended.map((event) => event.id))
  return [...ended, ...fetched.filter((event) => !endedIds.has(event.id))].sort(
    (a, b) => b.startAt.localeCompare(a.startAt)
  )
}

/** Sets `lastmod` for one page, in both languages. */
export function touchSitemap(
  sitemap: string,
  path: string,
  date: string
): string {
  let next = sitemap
  for (const prefix of ["", "/en"]) {
    const loc = `<loc>https://www.ailabs.sv${prefix}${path}</loc>`
    const at = next.indexOf(loc)
    if (at < 0) throw new Error(`${loc} is not in the sitemap`)
    next =
      next.slice(0, at) +
      next
        .slice(at)
        .replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${date}</lastmod>`)
  }
  return next
}
