import { useEffect, useRef } from "react"

import type { HalftoneGlyph } from "@/lib/halftone-glyphs"
import { onThemeChange } from "@/lib/theme-change"
import { cn } from "@/lib/utils"

type HalftoneFigureProps = {
  /** Short text to print, such as the day of the month. */
  text?: string
  /** A picture to print, from `halftoneGlyphs`. */
  glyph?: HalftoneGlyph
  /** Prints a tick over whatever `text` says. */
  check?: boolean
  /** Prints `text` as large as the box allows, even a narrow "1". */
  fill?: boolean
  className?: string
}

const MARK_SRC = "/brand/ailabs-iso-dark.svg"
const FACE = `"Plus Jakarta Sans Variable"`
/** Samples per cell, each way, when a figure is read into the grid. */
const SUB = 4
/** Tones between the lit side and the shade; one canvas fill per tone. */
const TONES = 12
/** Where the lamp rests: above the figure, to its upper left, as the hero's. */
const LAMP_REST = { x: -0.6, y: -0.7 }
const LAMP_HEIGHT = 0.55
/** How rounded the figure reads. */
const RELIEF = 2.1
/**
 * Two digits never print larger than this (in ems of width), so a narrow
 * "11" keeps the size of a wide "28".
 */
const MIN_WIDTH_EM = 1.08
/** Milliseconds the change takes to cross the figure from its corner. */
const RIPPLE_MS = 240

type Figure =
  | { kind: "mark" }
  | { kind: "check" }
  | { kind: "text"; text: string; fill: boolean }
  | { kind: "glyph"; glyph: HalftoneGlyph }

type Press = {
  print: (figure: Figure) => void
  destroy: () => void
}

/** A box blur along one axis, in place of `ctx.filter`, which Safari lacks. */
function blur(
  source: Float32Array,
  width: number,
  height: number,
  radius: number,
  vertical: boolean
) {
  const out = new Float32Array(source.length)
  const lines = vertical ? width : height
  const length = vertical ? height : width
  const step = vertical ? width : 1
  const next = vertical ? 1 : width
  for (let line = 0; line < lines; line++) {
    const at = (k: number) =>
      k < 0 || k >= length ? 0 : source[line * next + k * step]
    let sum = 0
    for (let k = -radius; k < radius; k++) sum += at(k)
    for (let k = 0; k < length; k++) {
      sum += at(k + radius) - at(k - radius - 1)
      out[line * next + k * step] = sum / (2 * radius + 1)
    }
  }
  return out
}

function createPress(
  wrap: HTMLElement,
  canvas: HTMLCanvasElement
): Press | null {
  const ctx = canvas.getContext("2d")
  if (
    !ctx ||
    typeof window.matchMedia !== "function" ||
    typeof IntersectionObserver !== "function" ||
    typeof ResizeObserver !== "function"
  ) {
    return null
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const surface = wrap.closest<HTMLElement>("[data-halftone-surface]") ?? wrap

  let alive = true
  let visible = false
  let raf = 0
  let last = 0
  let printedAt = 0
  let w = 0
  let h = 0
  let cell = 10
  let cols = 0
  let rows = 0
  let figure: Figure | null = null
  let inks: Array<string> = []
  let mark: HTMLImageElement | null = null
  let fontReady = false
  const lamp = { ...LAMP_REST, toX: LAMP_REST.x, toY: LAMP_REST.y }

  // Per dot: how much ink it is going to and has, and which way it faces.
  let goal = new Float32Array(0)
  let ink = new Float32Array(0)
  let goalX = new Float32Array(0)
  let goalY = new Float32Array(0)
  let faceX = new Float32Array(0)
  let faceY = new Float32Array(0)

  function readInks() {
    const style = getComputedStyle(wrap)
    const channels = (name: string) => {
      const hex = style.getPropertyValue(name).trim()
      return [1, 3, 5].map((from) => parseInt(hex.slice(from, from + 2), 16))
    }
    const stops = ["--ht-lit", "--ht-mid", "--ht-ink"].map(channels)
    inks = Array.from({ length: TONES }, (_, tone) => {
      const at = (tone / (TONES - 1)) * 2
      const from = stops[at < 1 ? 0 : 1]
      const to = stops[at < 1 ? 1 : 2]
      const mix = at < 1 ? at : at - 1
      return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * mix)).join(" ")})`
    })
  }

  /** Paints the figure flat; only its alpha is read. False: not ready yet. */
  function paint(g: CanvasRenderingContext2D, width: number, height: number) {
    if (!figure) return false
    if (figure.kind === "mark") {
      if (!mark) return false
      const scale = Math.min(
        width / mark.naturalWidth,
        height / mark.naturalHeight
      )
      const markW = mark.naturalWidth * scale
      const markH = mark.naturalHeight * scale
      g.drawImage(
        mark,
        startOf(width - markW),
        (height - markH) / 2,
        markW,
        markH
      )
      return true
    }
    if (figure.kind === "check") {
      const unit = Math.min(width, height * 1.25) / 24
      g.translate(width / 2 - 12 * unit, height / 2 - 12 * unit)
      g.scale(unit, unit)
      g.lineWidth = 4.6
      g.lineCap = "round"
      g.lineJoin = "round"
      g.beginPath()
      g.moveTo(4.4, 13)
      g.lineTo(9.4, 18)
      g.lineTo(19.6, 6.4)
      g.stroke()
      return true
    }
    if (figure.kind === "glyph") {
      const { box, fill, line, lineWidth = 3, cut } = figure.glyph
      const unit = Math.min(width / box[0], height / box[1])
      g.translate(startOf(width - box[0] * unit), (height - box[1] * unit) / 2)
      g.scale(unit, unit)
      g.lineWidth = lineWidth
      g.lineCap = "round"
      g.lineJoin = "round"
      if (fill) g.fill(new Path2D(fill))
      if (line) g.stroke(new Path2D(line))
      if (cut) {
        g.globalCompositeOperation = "destination-out"
        g.fill(new Path2D(cut))
      }
      return true
    }
    if (!fontReady) return false
    const set = (size: number) => {
      g.font = `700 ${size}px ${FACE}, sans-serif`
      // Browsers without it print the digits at their natural spacing.
      if ("letterSpacing" in g) g.letterSpacing = `${-size * 0.05}px`
    }
    set(100)
    const probe = g.measureText(figure.text)
    const size =
      Math.min(
        width /
          (probe.actualBoundingBoxLeft + probe.actualBoundingBoxRight || 1),
        height /
          (probe.actualBoundingBoxAscent + probe.actualBoundingBoxDescent || 1),
        figure.fill ? Infinity : width / (MIN_WIDTH_EM * 100)
      ) * 98.5
    set(size)
    const box = g.measureText(figure.text)
    const inkWidth = box.actualBoundingBoxLeft + box.actualBoundingBoxRight
    g.fillText(
      figure.text,
      box.actualBoundingBoxLeft + SUB / 2 + startOf(width - inkWidth - SUB),
      (height + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2
    )
    return true
  }

  /** The figure sits where text would: `text-center` and `text-right` move it. */
  function startOf(free: number) {
    const align = getComputedStyle(wrap).textAlign
    return align === "right" ? free : align === "center" ? free / 2 : 0
  }

  /** Reads the figure into the grid: each dot's ink and the relief it is on. */
  function sample() {
    if (cols < 1 || rows < 1) return false
    const width = cols * SUB
    const height = rows * SUB
    const off = document.createElement("canvas")
    off.width = width
    off.height = height
    const g = off.getContext("2d", { willReadFrequently: true })
    if (!g || !paint(g, width, height)) return false
    const data = g.getImageData(0, 0, width, height).data
    const flat = new Float32Array(width * height)
    for (let i = 0; i < flat.length; i++) flat[i] = data[i * 4 + 3] / 255

    const radius = Math.max(
      4,
      Math.round(Math.min(width * 0.05, height * 0.07))
    )
    let relief = flat
    for (let pass = 0; pass < 2; pass++) {
      relief = blur(relief, width, height, radius, false)
      relief = blur(relief, width, height, radius, true)
    }
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col
        let sum = 0
        for (let v = 0; v < SUB; v++) {
          for (let u = 0; u < SUB; u++) {
            sum += flat[(row * SUB + v) * width + col * SUB + u]
          }
        }
        goal[i] = sum / (SUB * SUB)
        const x = Math.min(width - 3, Math.max(2, col * SUB + 2))
        const y = Math.min(height - 3, Math.max(2, row * SUB + 2))
        goalX[i] =
          (relief[y * width + x - 2] - relief[y * width + x + 2]) * radius
        goalY[i] =
          (relief[(y - 2) * width + x] - relief[(y + 2) * width + x]) * radius
      }
    }
    return true
  }

  function settle() {
    ink.set(goal)
    faceX.set(goalX)
    faceY.set(goalY)
    lamp.x = lamp.toX
    lamp.y = lamp.toY
  }

  function draw() {
    if (!ctx || inks.length === 0) return
    ctx.clearRect(0, 0, w, h)
    const length = Math.hypot(lamp.x, lamp.y, LAMP_HEIGHT)
    const lampX = lamp.x / length
    const lampY = lamp.y / length
    const lampZ = LAMP_HEIGHT / length
    const left = (w - cols * cell) / 2 + cell / 2
    const top = (h - rows * cell) / 2 + cell / 2
    const tones = inks.map(() => new Path2D())
    for (let i = 0; i < ink.length; i++) {
      if (ink[i] < 0.03) continue
      const nx = faceX[i] * RELIEF
      const ny = faceY[i] * RELIEF
      const facing = Math.max(
        0,
        (nx * lampX + ny * lampY + lampZ) / Math.hypot(nx, ny, 1)
      )
      // What the light reaches thins out and turns violet; the shade is ink.
      const shade = 1 - Math.min(1, Math.max(0, (facing - 0.12) / 0.84))
      const r = cell * 0.5 * Math.sqrt(ink[i]) * (0.3 + 0.68 * shade ** 0.62)
      if (r < 0.35) continue
      const x = left + (i % cols) * cell
      const y = top + Math.floor(i / cols) * cell
      const tone =
        tones[Math.round(Math.min(1, shade * 1.25) * (tones.length - 1))]
      tone.moveTo(x + r, y)
      tone.arc(x, y, r, 0, Math.PI * 2)
    }
    tones.forEach((path, tone) => {
      ctx.fillStyle = inks[tone]
      ctx.fill(path)
    })
  }

  function frame(now: number) {
    raf = 0
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    const ease = 1 - Math.exp(-seconds * 13)
    const lampEase = 1 - Math.exp(-seconds * 7)
    lamp.x += (lamp.toX - lamp.x) * lampEase
    lamp.y += (lamp.toY - lamp.y) * lampEase
    let moving =
      Math.abs(lamp.toX - lamp.x) + Math.abs(lamp.toY - lamp.y) > 0.004
    const age = now - printedAt
    for (let i = 0; i < ink.length; i++) {
      if (
        ink[i] === goal[i] &&
        faceX[i] === goalX[i] &&
        faceY[i] === goalY[i]
      ) {
        continue
      }
      const wait =
        Math.hypot((i % cols) / cols, Math.floor(i / cols) / rows) * RIPPLE_MS +
        (i % 5) * 14
      if (age < wait) {
        moving = true
        continue
      }
      ink[i] += (goal[i] - ink[i]) * ease
      faceX[i] += (goalX[i] - faceX[i]) * ease
      faceY[i] += (goalY[i] - faceY[i]) * ease
      const left =
        Math.abs(goal[i] - ink[i]) +
        Math.abs(goalX[i] - faceX[i]) +
        Math.abs(goalY[i] - faceY[i])
      if (left < 0.008) {
        ink[i] = goal[i]
        faceX[i] = goalX[i]
        faceY[i] = goalY[i]
      } else {
        moving = true
      }
    }
    draw()
    if (moving) raf = requestAnimationFrame(frame)
  }

  /** Runs the frame loop until the dots rest; off screen they just land. */
  function wake() {
    if (!visible || reduced.matches) {
      settle()
      draw()
      return
    }
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function reprint() {
    if (!sample()) return
    printedAt = performance.now()
    wake()
  }

  function resize() {
    if (!ctx) return
    const { clientWidth, clientHeight } = wrap
    if (clientWidth < 1 || clientHeight < 1) return
    if (clientWidth === w && clientHeight === h) return
    w = clientWidth
    h = clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cell = Math.min(13, Math.max(5, Math.min(w / 40, h / 26)))
    cols = Math.floor(w / cell)
    rows = Math.floor(h / cell)
    const size = cols * rows
    goal = new Float32Array(size)
    ink = new Float32Array(size)
    goalX = new Float32Array(size)
    goalY = new Float32Array(size)
    faceX = new Float32Array(size)
    faceY = new Float32Array(size)
    if (sample()) settle()
    draw()
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const box = surface.getBoundingClientRect()
    lamp.toX = ((event.clientX - box.left) / box.width - 0.5) * 2.2
    lamp.toY = ((event.clientY - box.top) / box.height - 0.5) * 2.2
    if (!reduced.matches) wake()
  }
  const onLeave = () => {
    lamp.toX = LAMP_REST.x
    lamp.toY = LAMP_REST.y
    if (!reduced.matches) wake()
  }

  readInks()
  resize()

  const sizes = new ResizeObserver(resize)
  sizes.observe(wrap)
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  sight.observe(wrap)
  const offTheme = onThemeChange(() => {
    readInks()
    draw()
  })
  surface.addEventListener("pointermove", onMove)
  surface.addEventListener("pointerleave", onLeave)

  const image = new Image()
  image.onload = () => {
    if (!alive) return
    mark = image
    if (figure?.kind === "mark") reprint()
  }
  image.src = MARK_SRC
  void document.fonts.load(`700 100px ${FACE}`, "0123456789").then(() => {
    if (!alive) return
    fontReady = true
    if (figure?.kind === "text") reprint()
  })

  return {
    print(next) {
      figure = next
      reprint()
    },
    destroy() {
      alive = false
      cancelAnimationFrame(raf)
      sizes.disconnect()
      sight.disconnect()
      offTheme()
      surface.removeEventListener("pointermove", onMove)
      surface.removeEventListener("pointerleave", onLeave)
    },
  }
}

/**
 * A figure printed as halftone in light and shade, like the hero mark: short
 * text, a picture, a tick or, with nothing to say, the Ai Labs mark. When it
 * changes, the dots grow and shrink into the next one, rippling from the upper
 * left; the pointer over the closest `[data-halftone-surface]` moves the lamp.
 * Inks come from CSS: `--ht-lit`, `--ht-mid` and `--ht-ink`, as hex colours.
 * Decorative: say what it shows in text beside it. It draws only while
 * something moves on screen, and changes at once under reduced motion.
 */
function HalftoneFigure({
  text,
  glyph,
  check = false,
  fill = false,
  className,
}: HalftoneFigureProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pressRef = useRef<Press | null>(null)

  useEffect(() => {
    if (!wrapRef.current || !canvasRef.current) return
    const press = createPress(wrapRef.current, canvasRef.current)
    pressRef.current = press
    return () => {
      press?.destroy()
      pressRef.current = null
    }
  }, [])

  useEffect(() => {
    pressRef.current?.print(
      check
        ? { kind: "check" }
        : glyph
          ? { kind: "glyph", glyph }
          : text
            ? { kind: "text", text, fill }
            : { kind: "mark" }
    )
  }, [text, glyph, check, fill])

  return (
    <div ref={wrapRef} aria-hidden="true" className={cn("relative", className)}>
      {/* Out of flow: its own pixel size must never stretch the box it reads. */}
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  )
}

export { HalftoneFigure }
export type { HalftoneFigureProps }
