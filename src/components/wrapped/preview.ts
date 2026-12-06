import type { Locale, WrappedContent } from "@/content/types"

import { formats } from "./data"
import { FIXTURE } from "./fixture"
import { STILL_W, composeStill } from "./still"
import { dayStill, eventsStill, summaryStill } from "./story-stills"
import type { StillOf } from "./story-stills"

/**
 * The example stories fanned out on the intro: the stills of three
 * stories, set from the made-up regular in `fixture.ts`. The figures are
 * examples, never the visitor's.
 */

export type Example = "events" | "summary" | "day"

export const EXAMPLES: ReadonlyArray<Example> = ["events", "summary", "day"]

const STILL: Record<Example, StillOf> = {
  events: eventsStill,
  summary: summaryStill,
  day: dayStill,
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
  const still = STILL[kind](
    { data: FIXTURE, copy, f: formats(locale) },
    { mark: null, lockup: null }
  )
  if (!still) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(rect.height * dpr)
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const k = (rect.width * dpr) / STILL_W
  ctx.setTransform(k, 0, 0, k, 0, 0)
  composeStill(ctx, still.palette, still.items)
}
