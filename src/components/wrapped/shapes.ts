import { TAU, clamp } from "./canvas"
import { busiestMonth, monthsOf } from "./data"
import type { WrappedData, WrappedMonth, WrappedWeekday } from "./data"
import { ink, paintText, pill, wedge } from "./print"

/**
 * The shapes the `/wrapped` stories print, shared by the stories, the
 * summary image and the example stories on the intro. Each painter draws in
 * a slot's own pixels with red as the tone (see `Print`); the ones that
 * move also say when each part of the shape appears.
 */

type Painter = (g: CanvasRenderingContext2D, w: number, h: number) => void
type Delay = (x: number, y: number, w: number, h: number) => number

/** A filled circle; `tone` and `alpha` set its ink. */
export function disc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  { tone = 1, alpha = 1 } = {}
) {
  g.globalAlpha = alpha
  g.fillStyle = ink(tone)
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  g.fill()
  g.globalAlpha = 1
}

/* ---------- tickets ---------- */

/**
 * A ticket with a notch on each side where its stub tears off, `stub` of
 * the way along its long side.
 */
export function ticket(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  { tone = 1, stub = 0.72 } = {}
) {
  const notch = Math.min(w, h) * 0.09
  g.fillStyle = ink(tone)
  g.beginPath()
  g.roundRect(0, 0, w, h, Math.min(w, h) * 0.12)
  g.fill()
  g.save()
  g.globalCompositeOperation = "destination-out"
  for (const end of [0, 1]) {
    g.beginPath()
    if (h > w) g.arc(end * w, h * stub, notch, 0, TAU)
    else g.arc(w * stub, end * h, notch, 0, TAU)
    g.fill()
  }
  g.restore()
}

/**
 * One ticket for the year, punched once per event in the order they
 * happened, like a card stamped at every door.
 */
export function punchedTicket(events: number): Painter {
  const holes = Math.min(events, 24)
  const rows = holes <= 6 ? 1 : holes <= 14 ? 2 : 3
  const cols = Math.ceil(holes / rows)
  const body = 0.78
  return (g, w, h) => {
    ticket(g, w, h, { tone: 0.85, stub: body })
    const pad = h * 0.16
    const cw = (w * body - pad * 1.4) / cols
    const rh = (h - pad * 2) / rows
    const r = Math.min(cw, rh) * 0.32
    g.save()
    g.globalCompositeOperation = "destination-out"
    for (let i = 0; i < holes; i++) {
      const row = Math.floor(i / cols)
      // A short last row sits centred under the others.
      const inRow = row === rows - 1 ? holes - row * cols : cols
      const col = i - row * cols + (cols - inRow) / 2
      g.beginPath()
      g.arc(pad * 0.7 + cw * (col + 0.5), pad + rh * (row + 0.5), r, 0, TAU)
      g.fill()
    }
    g.restore()
  }
}

/** The ticket for a single event, its date torn out of the body. */
export function stubTicket(date: string): Painter {
  return (g, w, h) => {
    ticket(g, w, h, { tone: 0.85 })
    g.save()
    g.globalCompositeOperation = "destination-out"
    const bw = w * 0.72 * 0.84
    const bh = h * 0.5
    g.translate((w * 0.72 - bw) / 2, (h - bh) / 2)
    paintText(date)(g, bw, bh)
    g.restore()
  }
}

/* ---------- the months ---------- */

/**
 * Every month as a bar: the community's in shadow, this person's lit and
 * the busiest one brightest, with a glow of its own. The bars grow month
 * by month, from the floor up.
 */
export function monthBars(months: WrappedMonth[], best: WrappedMonth | null) {
  const top = Math.max(1, ...months.map((m) => m.community))
  const bar = (w: number, h: number, i: number, count: number) => {
    const col = w / 12
    const bw = col * 0.78
    const bh = Math.max(bw, (h * count) / top)
    return [i * col + (col - bw) / 2, h - bh, bw, bh] as const
  }
  const delay: Delay = (x, y, w, h) =>
    0.7 + Math.floor(x / (w / 12)) * 0.06 + ((h - y) / h) * 0.6
  const paint: Painter = (g, w, h) => {
    months.forEach((m, i) => {
      pill(g, ...bar(w, h, i, m.community), { tone: 0.08, alpha: 0.3 })
      if (m.mine > 0) {
        pill(g, ...bar(w, h, i, m.mine), {
          tone: m.month === best?.month ? 1 : 0.5,
        })
      }
    })
  }
  const glow: Painter = (g, w, h) => {
    if (best)
      pill(g, ...bar(w, h, best.month, best.mine), { tone: 0.95, alpha: 0.6 })
  }
  return { paint, glow, delay }
}

/* ---------- the flame ---------- */

/**
 * A flame drawn for the press, the same on every device (an emoji is not):
 * a tongue with a lick to one side, dim at the tip and brightest in its
 * core.
 */
export function paintFlame(g: CanvasRenderingContext2D, w: number, h: number) {
  const k = Math.min(w / 100, h / 120)
  g.save()
  g.translate((w - 100 * k) / 2, (h - 120 * k) / 2)
  g.scale(k, k)
  const glow = g.createRadialGradient(50, 100, 8, 50, 92, 92)
  glow.addColorStop(0, ink(0.8))
  glow.addColorStop(1, ink(0.18))
  g.fillStyle = glow
  g.fill(
    new Path2D(
      "M50 2C58 24 88 40 88 74C88 102 70 120 50 120C30 120 12 102 12 74C12 54 24 42 30 28C34 42 38 48 44 52C42 32 44 16 50 2Z"
    )
  )
  g.fillStyle = ink(1)
  g.fill(
    new Path2D(
      "M50 54C58 68 70 78 70 96C70 110 61 118 50 118C39 118 30 110 30 97C30 84 42 74 50 54Z"
    )
  )
  g.restore()
}

/* ---------- the week as a wheel ---------- */

/** Where a weekday's wedge points: Monday at the top, then clockwise. */
export const dayAngle = (day: number) => -Math.PI / 2 + (day * TAU) / 7

/**
 * The week as a wheel: one wedge per weekday, as long as this person's
 * events that day against the day they own, whose count sits in the hub.
 */
export function weekWheel(days: WrappedWeekday[], owned: WrappedWeekday) {
  const geometry = (w: number, h: number) => {
    const rim = Math.min(w, h) / 2
    return { rim, hub: rim * 0.42 }
  }
  const half = (TAU / 7) * 0.44
  const arm = (
    g: CanvasRenderingContext2D,
    w: number,
    h: number,
    day: number,
    k: number,
    style: { tone: number; alpha?: number }
  ) => {
    const { rim, hub } = geometry(w, h)
    const a = dayAngle(day)
    wedge(
      g,
      w / 2,
      h / 2,
      hub,
      hub + (rim - hub) * k,
      a - half,
      a + half,
      style
    )
  }
  const paint: Painter = (g, w, h) => {
    // The whole week, dim, so the lit wedges read as a dial.
    for (let day = 0; day < 7; day++)
      arm(g, w, h, day, 1, { tone: 0.28, alpha: 0.4 })
    for (const d of days) {
      if (d.mine > 0)
        arm(g, w, h, d.day, Math.max(0.16, d.mine / owned.mine), {
          tone: d.day === owned.day ? 1 : 0.5,
        })
    }
  }
  /** The owned day glows past its own edge. */
  const glow: Painter = (g, w, h) =>
    arm(g, w, h, owned.day, 1, { tone: 0.95, alpha: 0.5 })
  /** The owned day's count, in the hub. */
  const hub: Painter = (g, w, h) => {
    const { hub: r } = geometry(w, h)
    const bw = r * 1.6
    const bh = r * 1.2
    g.save()
    g.translate(w / 2 - bw / 2, h / 2 - bh / 2)
    paintText(String(owned.mine))(g, bw, bh)
    g.restore()
  }
  const delay: Delay = (x, y, w, h) => {
    const dx = x - w / 2
    const dy = y - h / 2
    const turn = (Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU
    const day = Math.round(turn / (TAU / 7)) % 7
    const { rim, hub: r } = geometry(w, h)
    return 0.8 + day * 0.08 + ((Math.hypot(dx, dy) - r) / (rim - r)) * 0.6
  }
  return { paint, glow, hub, delay }
}

/* ---------- the year in dots ---------- */

/**
 * The year as dots: one disc per event this person went to, stacked in
 * its month, the busiest month the brightest. The discs are stamped one by
 * one in the order the events happened.
 */
export function yearDots(data: WrappedData) {
  const months = monthsOf(data)
  const best = busiestMonth(data)?.month ?? -1
  const tall = Math.max(3, ...months.map((m) => m.mine))
  // order[month][k]: the place of this person's k-th event that month in
  // their year, for the stamping.
  const order: number[][] = months.map(() => [])
  data.mine.forEach((e, i) => order[Number(e.date.slice(5, 7)) - 1].push(i))
  const step = Math.min(0.16, 1.8 / Math.max(1, data.events))
  const geometry = (w: number, h: number) => {
    const col = w / 12
    const row = Math.min(col, h / tall)
    return { col, row, r: Math.min(col, row) * 0.4 }
  }
  const each = (
    w: number,
    h: number,
    draw: (x: number, y: number, r: number, m: number) => void
  ) => {
    const { col, row, r } = geometry(w, h)
    months.forEach((m, i) => {
      for (let k = 0; k < m.mine; k++)
        draw(col * (i + 0.5), h - row * (k + 0.5), r, i)
    })
  }
  const paint: Painter = (g, w, h) =>
    each(w, h, (x, y, r, m) => disc(g, x, y, r, { tone: m === best ? 1 : 0.6 }))
  /** The busiest month glows past its own edge. */
  const glow: Painter = (g, w, h) =>
    each(w, h, (x, y, r, m) => {
      if (m === best) disc(g, x, y, r * 1.1, { tone: 0.95, alpha: 0.55 })
    })
  const delay: Delay = (x, y, w, h) => {
    const { col, row } = geometry(w, h)
    const m = clamp(Math.floor(x / col), 0, 11)
    const at = order[m][Math.floor((h - y) / row)] as number | undefined
    return 0.9 + (at ?? 0) * step
  }
  /** When the last disc lands, for anything that follows it. */
  const done = 0.9 + data.events * step
  /**
   * How tall the slot should be, in hundredths of the sheet's width (cqw)
   * for a slot 84 wide: one row per disc in the fullest month (three at
   * least), never past 40, so a short year does not float in an empty box.
   */
  const height = Math.min(40, tall * 7)
  return { paint, glow, delay, done, height }
}

/* ---------- rooms as dots ---------- */

/**
 * This person's events in order as a block of discs, lit where `lit`
 * says, dim elsewhere; they pop in one by one.
 */
export function roomDots(lit: ReadonlyArray<boolean>) {
  const n = Math.max(1, lit.length)
  const cols =
    n <= 6 ? n : n <= 14 ? Math.ceil(n / 2) : Math.min(10, Math.ceil(n / 3))
  const rows = Math.ceil(n / cols)
  const geometry = (w: number, h: number) => {
    const cell = Math.min(w / cols, h / rows)
    return {
      cell,
      x0: (w - cell * cols) / 2,
      y0: (h - cell * rows) / 2,
    }
  }
  const paint: Painter = (g, w, h) => {
    const { cell, x0, y0 } = geometry(w, h)
    lit.forEach((on, i) => {
      const row = Math.floor(i / cols)
      const inRow = row === rows - 1 ? n - row * cols : cols
      const col = i - row * cols + (cols - inRow) / 2
      disc(
        g,
        x0 + cell * (col + 0.5),
        y0 + cell * (row + 0.5),
        cell * 0.36,
        on ? { tone: 1 } : { tone: 0.24, alpha: 0.62 }
      )
    })
  }
  const delay: Delay = (x, y, w, h) => {
    const { cell, x0, y0 } = geometry(w, h)
    const row = clamp(Math.floor((y - y0) / cell), 0, rows - 1)
    const col = clamp(Math.floor((x - x0) / cell), 0, cols - 1)
    return 0.8 + (row * cols + col) * Math.min(0.12, 1.4 / n)
  }
  return { paint, delay }
}

/* ---------- rules ---------- */

/**
 * A rule across the slot; printed in a slot one cell tall with `snap`, it
 * becomes a single row of dots.
 */
export const paintRule: Painter = (g, w, h) =>
  pill(g, 0, h * 0.2, w, h * 0.6, { tone: 0.55, alpha: 0.8 })

/** The torn edge of a receipt, as a zigzag of dots. */
export const paintTear: Painter = (g, w, h) => {
  const teeth = Math.max(4, Math.round(w / (h * 1.6)))
  const tw = w / teeth
  g.strokeStyle = ink(0.55)
  g.globalAlpha = 0.9
  g.lineWidth = Math.max(3, h * 0.2)
  g.lineJoin = "round"
  g.beginPath()
  g.moveTo(0, h * 0.25)
  for (let i = 0; i < teeth; i++) {
    g.lineTo(tw * (i + 0.5), h * 0.75)
    g.lineTo(tw * (i + 1), h * 0.25)
  }
  g.stroke()
  g.globalAlpha = 1
}

/** A rule's dots run in from the left. */
export const ruleDelay =
  (start: number): Delay =>
  (x, _y, w) =>
    start + (x / w) * 0.5
