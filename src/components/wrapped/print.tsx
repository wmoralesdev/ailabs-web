import { useEffect, useRef } from "react"
import type { RefObject } from "react"

import { clamp, dot, hash, paths, ramp, smooth, useCanvasLoop } from "./canvas"
import type { Frame } from "./canvas"
import { FONT } from "./fonts"
import { LEVELS, NIGHT, interference, useRamp } from "./waves"
import type { Palette } from "./waves"

/**
 * The `/wrapped` press. Every story is one canvas on one screen of dots:
 * the waves at the top and the foot, and whatever the story prints (a
 * number, a chart, an emoji) where its layout leaves a slot. The grid is
 * the landing hero's, square and `CELL` pixels from the frame's corner, so
 * the hero mark printed by `HalftoneCanvas` on the cover lands on the
 * same dots. Type stays type; everything drawn is halftone.
 */

/** Grid pitch in CSS pixels, shared with the cover's `HalftoneCanvas`. */
export const CELL = 8

export type Print = {
  /** The element that holds the print's place in the layout. */
  slot: RefObject<HTMLElement | null>
  /**
   * Paints the shape in the slot's box, in its own pixels. Alpha is how much
   * ink a dot takes; red is its tone (0 fringe to 1 core) unless `tone` is
   * `"luma"`, which reads the painted colour's brightness instead.
   */
  paint: (g: CanvasRenderingContext2D, w: number, h: number) => void
  tone?: "red" | "luma"
  /** How diffuse the edge reads, as a blur in cells. */
  soft?: number
  /**
   * `"settle"`: the dots arrive scattered and settle into place, like the
   * hero mark. `"grow"`: each dot pops in at its own `delay`.
   */
  motion?: "settle" | "grow"
  /** Seconds after the story opens that a dot (in slot pixels) appears. */
  delay?: (x: number, y: number, w: number, h: number) => number
  /**
   * Centres the slot on the nearest row of the grid, so a print one cell
   * tall (a rule) lands on a single row of dots instead of two half rows.
   */
  snap?: boolean
}

type Dot = {
  x: number
  y: number
  ink: number
  tone: number
  delay: number
  /** Where a settling dot starts, relative to home. */
  dx: number
  dy: number
  settle: boolean
}

const SETTLE_SECONDS = 1.5
const GROW_SECONDS = 0.5

const backOut = (k: number, s = 1.25) => {
  const u = k - 1
  return 1 + (s + 1) * u * u * u + s * u * u
}

/** A box in the frame's CSS pixels. */
export type Box = { x: number; y: number; w: number; h: number }

/** Samples one print's shape, painted in `box`, onto the grid. */
function sampleBox(
  print: Omit<Print, "slot">,
  { x: bx, y: top, w: bw, h: bh }: Box,
  seed: number,
  dots: Dot[]
) {
  if (bw < 1 || bh < 1) return
  let by = top
  if (print.snap) {
    const mid = top + bh / 2
    by += (Math.floor(mid / CELL) + 0.5) * CELL - mid
  }
  const soft = (print.soft ?? 0.8) * CELL
  const pad = Math.ceil(soft * 2.5)
  const scale = 0.5
  const off = document.createElement("canvas")
  off.width = Math.ceil((bw + pad * 2) * scale)
  off.height = Math.ceil((bh + pad * 2) * scale)
  const g = off.getContext("2d", { willReadFrequently: true })
  if (!g) return
  if (soft > 0) g.filter = `blur(${soft * scale}px)`
  g.scale(scale, scale)
  g.translate(pad, pad)
  print.paint(g, bw, bh)
  const data = g.getImageData(0, 0, off.width, off.height).data
  const c0 = Math.max(0, Math.floor((bx - pad) / CELL))
  const c1 = Math.ceil((bx + bw + pad) / CELL)
  const r0 = Math.max(0, Math.floor((by - pad) / CELL))
  const r1 = Math.ceil((by + bh + pad) / CELL)
  let id = seed
  for (let row = r0; row <= r1; row++) {
    for (let col = c0; col <= c1; col++, id++) {
      const x = (col + 0.5) * CELL
      const y = (row + 0.5) * CELL
      const lx = x - bx
      const ly = y - by
      const ix = Math.floor((lx + pad) * scale)
      const iy = Math.floor((ly + pad) * scale)
      if (ix < 0 || iy < 0 || ix >= off.width || iy >= off.height) continue
      const p = (iy * off.width + ix) * 4
      const ink = data[p + 3] / 255
      if (ink < 0.05) continue
      const tone =
        print.tone === "luma"
          ? (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) /
            255
          : data[p] / 255
      const settle = print.motion === "settle"
      dots.push({
        x,
        y,
        ink,
        tone,
        delay: print.delay?.(lx, ly, bw, bh) ?? 0,
        dx: settle ? (hash(id, 11) - 0.5) * bw * 0.9 : 0,
        dy: settle ? (hash(id, 12) - 0.5) * bh * 1.4 : 0,
        settle,
      })
    }
  }
}

/** Reads every print's slot and samples its shape onto the grid. */
function sampleDots(prints: ReadonlyArray<Print>, canvas: HTMLCanvasElement) {
  const frame = canvas.getBoundingClientRect()
  const dots: Dot[] = []
  prints.forEach((print, i) => {
    const el = print.slot.current
    if (!el) return
    const box = el.getBoundingClientRect()
    sampleBox(
      print,
      {
        x: box.left - frame.left,
        y: box.top - frame.top,
        w: box.width,
        h: box.height,
      },
      i * 1e6,
      dots
    )
  })
  return dots
}

/** The waves on the shared grid: dots grow and brighten with the light. */
function printWaves(
  { ctx, w, h, t, pointer }: Frame,
  colors: ReadonlyArray<string>,
  calm: boolean
) {
  const field = interference(w, h, t, calm)
  const inks = paths(LEVELS)
  const grain = new Path2D()
  const reach = w * w * 0.014
  const cols = Math.ceil(w / CELL)
  const rows = Math.ceil(h / CELL)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * CELL
      const y = (row + 0.5) * CELL
      let ink = field(x, y)
      if (pointer.ink > 0.01) {
        const px = x - pointer.x
        const py = y - pointer.y
        ink += pointer.ink * 0.6 * Math.exp(-(px * px + py * py) / reach)
      }
      if (ink < 0.07) {
        if (hash(row * cols + col, 3) < 0.16) dot(grain, x, y, CELL * 0.1)
        continue
      }
      ink = clamp(ink)
      const level = Math.min(LEVELS - 1, Math.floor(ink * LEVELS))
      dot(inks[level], x, y, CELL * 0.5 * Math.sqrt(ink))
    }
  }
  ctx.fillStyle = "#1e1a2b"
  ctx.fill(grain)
  inks.forEach((path, k) => {
    ctx.fillStyle = colors[k]
    ctx.fill(path)
  })
}

/**
 * Draws the sampled dots at time `t`: settling or popping in, then lit by
 * a slow glint (unless `glint` is off) and the pointer.
 */
function printDots(
  { ctx, w, h, t, pointer }: Pick<Frame, "ctx" | "w" | "h" | "t" | "pointer">,
  dots: ReadonlyArray<Dot>,
  colors: ReadonlyArray<string>,
  glint = true
) {
  const inks = paths(LEVELS)
  const sweep = ((t * 0.22) % 1.4) - 0.2
  const reach = (w * 0.16) ** 2
  for (const d of dots) {
    const k = clamp((t - d.delay) / (d.settle ? SETTLE_SECONDS : GROW_SECONDS))
    if (k <= 0) continue
    let x = d.x
    let y = d.y
    let grow: number
    if (d.settle) {
      const e = backOut(k)
      x += d.dx * (1 - e)
      y += d.dy * (1 - e)
      grow = 0.35 + 0.65 * smooth(k, 0, 0.6)
    } else {
      grow = backOut(k, 1.8)
    }
    const u = (x / w) * 0.75 + (y / h) * 0.25
    const shine = glint ? Math.exp(-(((u - sweep) / 0.07) ** 2)) : 0
    let lamp = 0
    if (pointer.ink > 0.01) {
      const px = x - pointer.x
      const py = y - pointer.y
      lamp = pointer.ink * Math.exp(-(px * px + py * py) / reach)
    }
    const tone = clamp(
      0.22 + 0.78 * d.tone * (0.78 + 0.22 * d.ink) + 0.3 * shine + 0.4 * lamp
    )
    const level = Math.min(LEVELS - 1, Math.floor(tone * LEVELS))
    const r =
      CELL *
      0.54 *
      smooth(d.ink, 0.05, 0.92) *
      grow *
      (1 + 0.1 * shine + 0.15 * lamp)
    dot(inks[level], x, y, r)
  }
  inks.forEach((path, k) => {
    ctx.fillStyle = colors[k]
    ctx.fill(path)
  })
}

/**
 * One story's canvas: night, the waves, and its prints. A slow glint
 * crosses the prints every few seconds and the pointer lights them up.
 */
export function PrintStage({
  palette,
  prints = [],
  calm = false,
}: {
  palette: Palette
  prints?: ReadonlyArray<Print>
  calm?: boolean
}) {
  const colors = useRamp(palette)
  // The sampled dots, kept between frames until the frame resizes or the
  // web fonts arrive (slots move and numbers change face).
  const cache = useRef<{ size: number; dots: Dot[] } | null>(null)
  useEffect(() => {
    if (!("fonts" in document)) return
    let alive = true
    void document.fonts.ready.then(() => {
      if (alive) cache.current = null
    })
    return () => {
      alive = false
    }
  }, [])
  const ref = useCanvasLoop((frame) => {
    const { ctx, w, h, size } = frame
    ctx.fillStyle = NIGHT
    ctx.fillRect(0, 0, w, h)
    printWaves(frame, colors, calm)
    if (prints.length === 0) return
    if (cache.current?.size !== size) {
      cache.current = { size, dots: sampleDots(prints, ctx.canvas) }
    }
    printDots(frame, cache.current.dots, colors)
  })
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  )
}

/**
 * A finished, still sheet on any 2D context, in CSS pixels `w` by `h`: the
 * calm waves and every print at rest in its box. For images to share.
 */
export function printStill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  palette: Palette,
  prints: ReadonlyArray<Omit<Print, "slot"> & { box: Box }>
) {
  const colors = ramp(palette.stops, LEVELS)
  const frame = {
    ctx,
    w,
    h,
    t: 30,
    pointer: { x: -1e4, y: -1e4, ink: 0 },
    size: 0,
    reduced: true,
  }
  ctx.fillStyle = NIGHT
  ctx.fillRect(0, 0, w, h)
  printWaves(frame, colors, true)
  const dots: Dot[] = []
  prints.forEach((print, i) => sampleBox(print, print.box, i * 1e6, dots))
  printDots(frame, dots, colors, false)
}

/* ---------- what can be printed ---------- */

export const ink = (tone: number) => `rgb(${Math.round(clamp(tone) * 255)} 0 0)`

/** Text set as large as fits the slot (centred or from its start), in its real proportions. */
export function paintText(
  text: string,
  {
    weight = 800,
    family = FONT.unbounded,
    tone = 1,
    align = "center",
  }: {
    weight?: number
    family?: string
    tone?: number
    align?: "center" | "start"
  } = {}
) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.font = `${weight} 100px ${family}`
    const m = g.measureText(text)
    const left = m.actualBoundingBoxLeft
    const top = m.actualBoundingBoxAscent
    const tw = left + m.actualBoundingBoxRight
    const th = top + m.actualBoundingBoxDescent
    const k = Math.min(w / tw, h / th)
    g.save()
    g.translate(align === "start" ? 0 : (w - tw * k) / 2, (h - th * k) / 2)
    g.scale(k, k)
    g.fillStyle = ink(tone)
    g.fillText(text, left, top)
    g.restore()
  }
}

/** An emoji as large as fits the slot; its own colours set the tones. */
export function paintEmoji(emoji: string) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    const size = Math.min(w, h)
    g.font = `${size * 0.84}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillText(emoji, w / 2, h / 2 + size * 0.05)
  }
}

/** A rounded bar, for charts; `tone` and `alpha` set its ink. */
export function pill(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  { tone = 1, alpha = 1 } = {}
) {
  g.globalAlpha = alpha
  g.fillStyle = ink(tone)
  g.beginPath()
  g.roundRect(x, y, w, h, Math.min(w, h) / 2)
  g.fill()
  g.globalAlpha = 1
}

/** A ring segment around (`cx`, `cy`) from radius `r0` to `r1`, for wheels. */
export function wedge(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
  { tone = 1, alpha = 1 } = {}
) {
  g.globalAlpha = alpha
  g.fillStyle = ink(tone)
  g.beginPath()
  g.arc(cx, cy, r1, a0, a1)
  g.arc(cx, cy, r0, a1, a0, true)
  g.closePath()
  g.fill()
  g.globalAlpha = 1
}
