import { describe, expect, it } from "vitest"

import { dayKey } from "@/lib/cal-booking"
import {
  groupByDayPart,
  mondayOf,
  monthFromId,
  monthId,
  weeksFrom,
} from "./booking-weeks"

describe("booking weeks", () => {
  it("finds the Monday of any day, Sunday included", () => {
    expect(dayKey(mondayOf(new Date(2026, 11, 21)))).toBe("2026-12-21")
    expect(dayKey(mondayOf(new Date(2026, 11, 25)))).toBe("2026-12-21")
    expect(dayKey(mondayOf(new Date(2026, 11, 27)))).toBe("2026-12-21")
  })

  it("rolls over the end of the month and the year", () => {
    const weeks = weeksFrom(new Date(2026, 11, 21), 3)
    expect(weeks).toHaveLength(3)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
    expect(dayKey(weeks[1][4])).toBe("2027-01-01")
    expect(dayKey(weeks[2][6])).toBe("2027-01-10")
  })

  it("names months both ways", () => {
    const month = new Date(2027, 0, 1)
    expect(monthFromId(monthId(new Date(2027, 0, 19)))).toEqual(month)
  })

  it("groups times by part of the day and leaves empty parts out", () => {
    const at = (hour: number, minute = 0) =>
      new Date(2026, 11, 21, hour, minute).toISOString()
    expect(groupByDayPart([at(11, 30), at(12), at(17, 30)])).toEqual([
      { part: "morning", starts: [at(11, 30)] },
      { part: "afternoon", starts: [at(12), at(17, 30)] },
    ])
    expect(groupByDayPart([at(18)])).toEqual([
      { part: "evening", starts: [at(18)] },
    ])
    expect(groupByDayPart([])).toEqual([])
  })
})
