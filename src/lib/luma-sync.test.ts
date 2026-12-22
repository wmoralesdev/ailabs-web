import { describe, expect, it } from "vitest"

import type { LumaEvent } from "@/content/luma-events"
import { mergeLumaEvents, touchSitemap } from "@/lib/luma-sync"

const now = new Date("2026-12-21T12:00:00.000Z")

function event(id: string, startAt: string, name = id): LumaEvent {
  return {
    id,
    name,
    startAt,
    timezone: "America/El_Salvador",
    href: `https://luma.com/${id}`,
    hosts: ["Ai Labs"],
  }
}

describe("luma sync", () => {
  it("adds new events, newest first", () => {
    const merged = mergeLumaEvents(
      [event("old", "2026-10-01T00:00:00.000Z")],
      [
        event("new", "2026-12-10T00:00:00.000Z"),
        event("next", "2027-01-10T00:00:00.000Z"),
      ],
      now
    )
    expect(merged.map(({ id }) => id)).toEqual(["next", "new", "old"])
  })

  it("keeps ended events as they were, even if Luma edits or drops them", () => {
    const known = [
      event("edited", "2026-10-02T00:00:00.000Z", "Ours"),
      event("dropped", "2026-10-01T00:00:00.000Z"),
    ]
    expect(
      mergeLumaEvents(
        known,
        [event("edited", "2026-10-02T00:00:00.000Z", "Theirs")],
        now
      )
    ).toEqual(known)
  })

  it("moves a rescheduled event and drops a cancelled one", () => {
    const moved = event("moved", "2027-02-01T00:00:00.000Z")
    expect(
      mergeLumaEvents(
        [
          event("moved", "2027-01-01T00:00:00.000Z"),
          event("cancelled", "2027-01-05T00:00:00.000Z"),
        ],
        [moved],
        now
      )
    ).toEqual([moved])
  })

  it("dates one page of the sitemap in both languages", () => {
    const url = (path: string) =>
      `<url><loc>https://www.ailabs.sv${path}</loc><lastmod>2026-01-01</lastmod></url>`
    const sitemap = ["/", "/events", "/en/events", "/brand"].map(url).join("")
    const next = touchSitemap(sitemap, "/events", "2026-12-21")
    expect(next.match(/2026-12-21/g)).toHaveLength(2)
    expect(next).toContain(url("/brand"))
    expect(next).toContain(url("/"))
    expect(() => touchSitemap(sitemap, "/nope", "2026-12-21")).toThrow()
  })
})
