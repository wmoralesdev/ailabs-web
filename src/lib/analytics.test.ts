import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type Tagged = Window & { dataLayer?: Array<ArrayLike<unknown>> }

const LIVE_HOST = "www.ailabs.sv"

/** What was sent to Google's tag, as plain arrays. */
const sent = () =>
  ((window as Tagged).dataLayer ?? []).map((command) => Array.from(command))
const tags = () =>
  Array.from(document.head.querySelectorAll("script"), (script) => script.src)

/** A fresh module, as on every page load. */
const load = () => import("@/lib/analytics")

describe("analytics", () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    delete (window as Tagged).dataLayer
    document.head.replaceChildren()
  })

  it("sends nothing without a measurement id or away from the live site", async () => {
    const { startAnalytics, trackBooking } = await load()
    startAnalytics("", LIVE_HOST)
    startAnalytics("G-TEST", "localhost")
    trackBooking("Capacitar a mi equipo")
    expect((window as Tagged).dataLayer).toBeUndefined()
    expect(tags()).toEqual([])
  })

  it("starts once, asks for consent first and loads Google's tag", async () => {
    const { startAnalytics } = await load()
    startAnalytics("G-TEST", LIVE_HOST)
    startAnalytics("G-TEST", LIVE_HOST)
    expect(sent().map(([command, name]) => [command, name])).toEqual([
      ["consent", "default"],
      ["consent", "default"],
      ["js", expect.any(Date)],
      ["config", "G-TEST"],
    ])
    expect(sent()[0][2]).toMatchObject({
      ad_storage: "denied",
      analytics_storage: "granted",
    })
    expect(sent()[1][2]).toMatchObject({
      analytics_storage: "denied",
      region: expect.arrayContaining(["ES", "GB", "CH"]),
    })
    expect(tags()).toEqual([
      "https://www.googletagmanager.com/gtag/js?id=G-TEST",
    ])
  })

  it("reports a booked diagnostic with its topic only", async () => {
    const { startAnalytics, trackBooking } = await load()
    startAnalytics("G-TEST", LIVE_HOST)
    trackBooking("Capacitar a mi equipo")
    expect(sent().at(-1)).toEqual([
      "event",
      "diagnostico_agendado",
      { tema: "Capacitar a mi equipo" },
    ])
  })
})
