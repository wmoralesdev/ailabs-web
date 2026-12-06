import { useMemo } from "react"

import { TAU, easeOut, ramp, smooth } from "./canvas"

/**
 * The light behind every `/wrapped` story ("Interferencia" in the Ai Labs
 * inks): two sources beyond the frame send out rings that cross and glow
 * where they meet. `print.tsx` prints them as halftone on night; each
 * dot's colour climbs the story's palette with the light (fringe, body,
 * core).
 */

export type Palette = {
  /** Fringe, body and core of the waves. */
  stops: readonly [string, string, string]
  /** Type on top of the night. */
  text: string
}

/** One palette per story, so every page of the year changes light. */
export const PALETTE = {
  cover: { stops: ["#2a1a8f", "#614afc", "#d6cffd"], text: "#c9c0ff" },
  people: { stops: ["#3d27c9", "#a35cff", "#ffd9f6"], text: "#e2c6ff" },
  month: { stops: ["#1f2a8f", "#5a6bff", "#cfd9ff"], text: "#bcc8ff" },
  streak: { stops: ["#4a1fb0", "#c14dff", "#ffe3f3"], text: "#f0c8ff" },
} as const satisfies Record<string, Palette>

export const NIGHT = "#09080e"
export const LEVELS = 10

/** The strength (0 and up) of the light at a point, for one frame. */
export type Field = (x: number, y: number) => number

/**
 * Two sources out of frame whose rings cross; the middle stays quiet.
 * `calm` keeps them to the top and the foot, for stories full of data.
 */
export function interference(
  w: number,
  h: number,
  t: number,
  calm = false
): Field {
  const enter = easeOut(t / 1.6)
  const gap = w * 0.12
  const a = [-w * 0.15, h * 0.12]
  const b = [w * 1.15, h * 0.88]
  const ring = (d: number, speed: number) =>
    Math.pow(0.5 + 0.5 * Math.cos(((d - t * speed) / gap) * TAU), 7)
  return (x, y) => {
    const quiet = calm
      ? smooth(Math.abs(y - h / 2) / (h / 2), 0.7, 1) * 0.8
      : smooth(Math.abs(y - h / 2) / (h / 2), 0.5, 0.92)
    if (quiet <= 0) return 0
    const ra = ring(Math.hypot(x - a[0], y - a[1]), w * 0.05)
    const rb = ring(Math.hypot(x - b[0], y - b[1]), w * 0.035)
    return (ra + rb) * 0.62 * quiet * enter
  }
}

export function useRamp(palette: Palette, n = LEVELS) {
  return useMemo(() => ramp(palette.stops, n), [palette, n])
}
