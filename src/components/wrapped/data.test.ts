import { describe, expect, it } from "vitest"

import { en } from "@/content/en"
import { es } from "@/content/es"

import {
  bestStreak,
  buildWrapped,
  busiestMonth,
  cleanName,
  creditsOf,
  fill,
  formats,
  identityOf,
  ownedDay,
  summaryFigures,
  weekdayOf,
} from "./data"
import type { CreditRow, WrappedData, WrappedRows } from "./data"

const attended = (event: string, pools: string[] = []): CreditRow => ({
  event,
  attended: true,
  codes: [],
  pools,
})

const year = (dates: string[], extra: Partial<WrappedData> = {}) =>
  ({
    name: "Ana",
    year: 2026,
    events: dates.length,
    people: 40,
    ahead: 80,
    credits: { total: 0, tools: [] },
    twin: 0,
    mine: dates.map((date) => ({
      date,
      name: "Lab",
      attendees: 30,
      met: 5,
      twin: false,
    })),
    days: dates.map((date) => ({ date, mine: true })),
    ...extra,
  }) satisfies WrappedData

describe("creditsOf", () => {
  it("values each event by its name, at the owner's rates", () => {
    const credits = creditsOf([
      attended("Cursor Cowork"),
      attended("Devin Night"),
      attended("ElevenLabs Worldwide Hackathon"),
      attended("Grok Build Night"),
      attended("Notion Workshop"),
      attended("v0 Prompt to Production"),
      attended("Zero to Agent"),
    ])
    expect(credits.tools).toEqual([
      { tool: "notion", usd: 60, n: 1 },
      { tool: "v0", usd: 40, n: 2 },
      { tool: "elevenlabs", usd: 22, n: 1 },
      { tool: "cursor", usd: 20, n: 1 },
      { tool: "devin", usd: 20, n: 1 },
      { tool: "grok", usd: 20, n: 1 },
    ])
    expect(credits.total).toBe(182)
  })

  it("gives the buildathon's kit in place of anything else that day", () => {
    expect(creditsOf([attended("AI Buildathon", ["CODEX", "CURSOR"])])).toEqual(
      { total: 550, tools: [{ tool: "buildathon", usd: 550, n: 1 }] }
    )
  })

  it("counts Codex and OpenAI as one, at US$50 per pool given", () => {
    expect(creditsOf([attended("Astra Commons", ["CODEX", "OPENAI"])])).toEqual(
      { total: 100, tools: [{ tool: "openai", usd: 100, n: 1 }] }
    )
    expect(creditsOf([attended("Codex Hackathon")]).total).toBe(50)
  })

  it("falls back to the pools of an event whose name says nothing", () => {
    expect(creditsOf([attended("Cowork", ["CURSOR"])]).tools).toEqual([
      { tool: "cursor", usd: 20, n: 1 },
    ])
    expect(creditsOf([attended("She Ships")])).toEqual({ total: 0, tools: [] })
  })

  it("counts the codes a registration without a check-in claimed", () => {
    const row: CreditRow = {
      event: "Codex Night",
      attended: false,
      codes: [
        { p: "CODEX", c: 1 },
        { p: "CURSOR", c: 0 },
      ],
      pools: ["CODEX", "CURSOR"],
    }
    expect(creditsOf([row])).toEqual({
      total: 50,
      tools: [{ tool: "openai", usd: 50, n: 1 }],
    })
  })
})

describe("buildWrapped", () => {
  const rows: WrappedRows = {
    name: "  Ana María López ",
    year: 2026,
    mine: [
      { id: "b", name: "??? Cowork", attendees: 20, date: "2026-03-14" },
      { id: "a", name: "Codex Hackathon", attendees: 90, date: "2026-02-07" },
      { id: "old", name: "Meetup", attendees: 30, date: "2025-11-01" },
    ],
    firsts: [{ id: "a", met: 12 }],
    people: 95,
    community: [
      { id: "a", date: "2026-02-07" },
      { id: "z", date: "2026-01-10" },
    ],
    rank: { below: 997, members: 1000 },
    credits: [attended("Codex Hackathon")],
    twin: [{ id: "b" }, { id: "old" }],
  }
  const data = buildWrapped(rows)

  it("keeps the year's events in order, with clean names", () => {
    expect(data.events).toBe(2)
    expect(data.mine).toEqual([
      {
        date: "2026-02-07",
        name: "Codex Hackathon",
        attendees: 90,
        met: 12,
        twin: false,
      },
      { date: "2026-03-14", name: "Cowork", attendees: 20, met: 0, twin: true },
    ])
  })

  it("counts the shared rooms of the year only, never who", () => {
    expect(data.twin).toBe(1)
  })

  it("greets by first name and ranks down to the percent", () => {
    expect(data.name).toBe("Ana")
    expect(data.ahead).toBe(99)
    expect(data.credits.total).toBe(50)
  })

  it("adds the person's own events to the community's days", () => {
    expect(data.days).toEqual([
      { date: "2026-01-10", mine: false },
      { date: "2026-02-07", mine: true },
      { date: "2026-03-14", mine: true },
    ])
  })
})

describe("weekdays and streaks", () => {
  it("numbers weekdays from Monday", () => {
    expect(weekdayOf("2026-01-05")).toBe(0)
    expect(weekdayOf("2026-10-17")).toBe(5)
    expect(weekdayOf("2026-12-06")).toBe(6)
  })

  it("finds the longest run of weeks and its weekday", () => {
    const data = year([
      "2026-03-07",
      "2026-08-08",
      "2026-08-15",
      "2026-08-22",
      "2026-08-29",
      "2026-10-03",
    ])
    expect(bestStreak(data)).toEqual({
      weeks: 4,
      first: "2026-08-08",
      last: "2026-08-29",
      weekday: 5,
    })
  })

  it("owns a weekday only with three events and a clear lead", () => {
    expect(ownedDay(year(["2026-08-08", "2026-08-15"]))).toBeNull()
    expect(
      ownedDay(year(["2026-08-08", "2026-08-12", "2026-08-15"]))?.day
    ).toBe(5)
    expect(
      ownedDay(year(["2026-08-08", "2026-08-12", "2026-08-15", "2026-08-19"]))
    ).toBeNull()
  })

  it("takes the earliest month on a tie", () => {
    expect(busiestMonth(year(["2026-03-01", "2026-05-01"]))?.month).toBe(2)
  })
})

describe("formats", () => {
  it("writes dates and spans in each language", () => {
    const fes = formats("es")
    const fen = formats("en")
    expect(fes.date("2026-10-17")).toBe("sábado 17 de octubre")
    expect(fen.date("2026-10-17")).toBe("Saturday, October 17")
    expect(fes.stub("2026-10-17")).toBe("17 OCT")
    expect(fen.stub("2026-10-17")).toBe("17 OCT")
    expect(fes.span("2026-08-08", "2026-08-29")).toBe("8 al 29 de agosto")
    expect(fen.span("2026-08-08", "2026-08-29")).toBe("August 8 to 29")
    expect(fes.span("2026-07-25", "2026-08-08")).toBe(
      "25 de julio al 8 de agosto"
    )
  })

  it("leaves a placeholder it has no value for", () => {
    expect(fill("{n} de {total}", { n: 2 })).toBe("2 de {total}")
  })

  it("cleans emoji the import lost", () => {
    expect(cleanName("???? Cowork  Night ??")).toBe("Cowork Night")
    expect(cleanName("¿Qué sigue?")).toBe("¿Qué sigue?")
  })
})

describe("summaryFigures", () => {
  it("keeps the figures that had a story, in order", () => {
    const data = year(["2026-08-08", "2026-08-15", "2026-09-12"])
    expect(summaryFigures(data, en.wrapped, formats("en"))).toEqual([
      { value: "3", label: en.wrapped.summary.events },
      { value: "40", label: en.wrapped.summary.people },
      { value: "Saturday", label: en.wrapped.summary.day },
      { value: "August", label: en.wrapped.summary.month },
    ])
  })

  it("adds the streak and stops at four", () => {
    const data = year(["2026-08-08", "2026-08-15", "2026-08-22", "2026-09-12"])
    expect(
      summaryFigures(data, es.wrapped, formats("es")).map((fig) => fig.value)
    ).toEqual(["4", "40", "3", "sábado"])
  })

  it("leaves a single event with its count and its people", () => {
    const figures = summaryFigures(
      year(["2026-10-17"]),
      es.wrapped,
      formats("es")
    )
    expect(figures.map((fig) => fig.label)).toEqual([
      es.wrapped.summary.eventsOne,
      es.wrapped.summary.people,
    ])
  })
})

describe("identityOf", () => {
  const id = es.wrapped.summary.identity

  it("takes the first identity that fits", () => {
    expect(identityOf(year(["2026-10-17"]), es.wrapped)).toBe(id.first)
    expect(
      identityOf(
        year(["2026-08-08", "2026-08-15", "2026-08-22", "2026-08-29"]),
        es.wrapped
      )
    ).toBe(id.streak)
    expect(
      identityOf(year(["2026-03-07", "2026-08-08", "2026-10-03"]), es.wrapped)
    ).toBe("Fiel de los sábados")
    expect(
      identityOf(year(["2026-03-02", "2026-08-08"], { ahead: 95 }), es.wrapped)
    ).toBe(id.regular)
  })

  it("falls back to the plain title", () => {
    expect(
      identityOf(year(["2026-03-02", "2026-08-08"]), es.wrapped)
    ).toBeNull()
  })
})
