import type { Locale, WrappedContent } from "@/content/types"

import { capitalize, fill, formats, ownedDay, weekdaysOf } from "./data"
import { FIXTURE } from "./fixture"
import { paintText } from "./print"
import { summaryStill } from "./share-image"
import { punchedTicket, weekWheel } from "./shapes"
import { CQ, STILL_W, composeStill } from "./still"
import type { StillItem } from "./still"
import { PALETTE } from "./waves"
import type { Palette } from "./waves"

/**
 * The example stories fanned out on the intro, set still from the made-up
 * regular in `fixture.ts`: their events, their summary and their day. The
 * figures are examples, never the visitor's.
 */

export type Example = "events" | "summary" | "day"

export const EXAMPLES: ReadonlyArray<Example> = ["events", "summary", "day"]

const eyebrow = (text: string, palette: Palette): StillItem => ({
  kind: "text",
  text,
  face: "accent",
  size: 5 * CQ,
  line: 6 * CQ,
  color: palette.text,
  alpha: 0.9,
})

const line = (text: string, gap: number): StillItem => ({
  kind: "text",
  text,
  face: "sans",
  size: 4.2 * CQ,
  line: 5.6 * CQ,
  width: 78 * CQ,
  color: "#fff",
  alpha: 0.85,
  gap,
})

function example(
  kind: Example,
  copy: WrappedContent,
  locale: Locale
): { palette: Palette; items: StillItem[] } {
  const data = FIXTURE
  const f = formats(locale)
  if (kind === "summary") {
    return {
      palette: PALETTE.cover,
      items: summaryStill({ data, copy, f }),
    }
  }
  if (kind === "events") {
    const p = PALETTE.events
    const first = Number(data.mine[0].date.slice(5, 7)) - 1
    const last = Number(data.mine[data.mine.length - 1].date.slice(5, 7)) - 1
    return {
      palette: p,
      items: [
        eyebrow(copy.events.eyebrow, p),
        {
          kind: "print",
          h: 28 * CQ,
          gap: 2 * CQ,
          prints: [{ paint: paintText(f.count(data.events)), soft: 1 }],
        },
        {
          kind: "text",
          text: fill(copy.events.unit, { year: data.year }),
          face: "display",
          weight: 600,
          size: 5.4 * CQ,
          tracking: -0.03,
          color: "#fff",
          gap: 3.5 * CQ,
        },
        {
          kind: "print",
          h: 38 * CQ,
          gap: 8 * CQ,
          prints: [{ paint: punchedTicket(data.events), soft: 0.45 }],
        },
        line(
          `${capitalize(
            fill(copy.events.line, {
              first: f.month(first),
              last: f.month(last),
            })
          )} ${fill(copy.events.rank, { pct: data.ahead })}`,
          6 * CQ
        ),
      ],
    }
  }
  const p = PALETTE.day
  const days = weekdaysOf(data)
  const owned = ownedDay(data)
  const wheel = owned ? weekWheel(days, owned) : null
  return {
    palette: p,
    items: [
      eyebrow(copy.day.eyebrow, p),
      {
        kind: "text",
        text: capitalize(
          fill(copy.day.headline, { days: copy.days[owned?.day ?? 5] })
        ),
        face: "display",
        weight: 700,
        size: 10 * CQ,
        line: 10.2 * CQ,
        tracking: -0.05,
        color: "#fff",
        gap: 2 * CQ,
      },
      {
        kind: "print",
        h: 70 * CQ,
        w: 70 * CQ,
        gap: 12 * CQ,
        prints: wheel
          ? [
              { paint: wheel.paint, soft: 0.45 },
              { paint: wheel.glow, soft: 2.2 },
              { paint: wheel.hub, soft: 0.6 },
            ]
          : [],
      },
      line(
        fill(copy.day.line, {
          n: owned?.mine ?? 0,
          events: data.events,
          day: f.weekday(owned?.day ?? 5),
        }),
        12 * CQ
      ),
    ],
  }
}

/**
 * Draws one example story on `canvas`, at the size it is shown and the
 * screen's pixel ratio; the fonts must already be loaded.
 */
export function drawExample(
  canvas: HTMLCanvasElement,
  kind: Example,
  copy: WrappedContent,
  locale: Locale
) {
  const rect = canvas.getBoundingClientRect()
  if (rect.width < 1) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(rect.height * dpr)
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const k = (rect.width * dpr) / STILL_W
  ctx.setTransform(k, 0, 0, k, 0, 0)
  const { palette, items } = example(kind, copy, locale)
  composeStill(ctx, palette, items)
}
