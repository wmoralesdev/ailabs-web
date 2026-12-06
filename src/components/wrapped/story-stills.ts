import type { WrappedContent } from "@/content/types"

import { TAU } from "./canvas"
import {
  bestStreak,
  busiestMonth,
  capitalize,
  coverHeadline,
  eventsLine,
  fill,
  hasMonth,
  identityOf,
  monthLines,
  monthsOf,
  ownedDay,
  streakLine,
  summaryFigures,
  topRooms,
  weekdaysOf,
} from "./data"
import type { Formats, WrappedEvent } from "./data"
import type { StoryProps } from "./player"
import { paintText } from "./print"
import type { Box, Print } from "./print"
import {
  dayAngle,
  monthBars,
  paintFlame,
  paintRule,
  punchedTicket,
  roomDots,
  stubTicket,
  weekWheel,
  yearDots,
} from "./shapes"
import { CQ, setType, wrap } from "./still"
import type { Still, StillAssets, StillItem } from "./still"
import { PALETTE } from "./waves"
import type { Palette } from "./waves"

/**
 * Every story set still: the image it downloads as and, for three of them,
 * the examples fanned out on the intro. Each stack follows its story on
 * screen, in the same `cqw` (one `CQ` here), with the type set as type and
 * the shapes printed by the same painters. Credits has none: the money
 * stays out of every image.
 */

export type StillOf = (props: StoryProps, assets: StillAssets) => Still | null

type Painter = Print["paint"]

/* ---------- the pieces every story repeats ---------- */

const eyebrow = (text: string, palette: Palette): StillItem => ({
  kind: "text",
  text,
  face: "accent",
  size: 5 * CQ,
  line: 6.25 * CQ,
  color: palette.text,
  alpha: 0.9,
})

const headline = (
  text: string,
  size: number,
  gap = 2,
  leading = 1.02
): StillItem => ({
  kind: "text",
  text,
  face: "display",
  weight: 700,
  size: size * CQ,
  line: size * leading * CQ,
  tracking: -0.05,
  color: "#fff",
  gap: gap * CQ,
  balance: true,
})

/** A number printed as large as its slot. */
const number = (text: string, h: number): StillItem => ({
  kind: "print",
  h: h * CQ,
  gap: 2 * CQ,
  prints: [{ paint: paintText(text), soft: 1 }],
})

/** What the printed number counts, right under it. */
const unit = (text: string): StillItem => ({
  kind: "text",
  text,
  face: "display",
  weight: 600,
  size: 5.4 * CQ,
  line: 6 * CQ,
  tracking: -0.03,
  color: "#fff",
  gap: 3.5 * CQ,
  balance: true,
})

/** The closing line of a story. */
const line = (text: string, palette: Palette, gap: number): StillItem => ({
  kind: "text",
  text,
  face: "sans",
  size: 4.2 * CQ,
  line: 5.8 * CQ,
  width: 78 * CQ,
  color: palette.text,
  alpha: 0.9,
  gap: gap * CQ,
  // Even lines, so none ends on a word of its own (`text-pretty` on screen).
  balance: true,
})

/** A painter drawn in part of its box, given in hundredths. */
const within =
  (paint: Painter, x: number, y: number, w: number, h: number): Painter =>
  (g, bw, bh) => {
    g.save()
    g.translate((bw * x) / 100, (bh * y) / 100)
    paint(g, (bw * w) / 100, (bh * h) / 100)
    g.restore()
  }

/* ---------- the stories ---------- */

/** The mark, then the greeting. */
export const coverStill: StillOf = ({ data, copy }, { mark }) => {
  const p = PALETTE.cover
  const items: StillItem[] = []
  if (mark) {
    items.push({
      kind: "print",
      w: 60 * CQ,
      h: ((60 * 324) / 278) * CQ,
      prints: [
        {
          paint: (g, w, h) => g.drawImage(mark, 0, 0, w, h),
          tone: "luma",
          soft: 0.5,
        },
      ],
    })
  }
  items.push(
    {
      kind: "text",
      text: fill(copy.cover.eyebrow, { year: data.year }),
      face: "accent",
      size: 4.4 * CQ,
      line: 5.6 * CQ,
      color: p.text,
      alpha: 0.8,
      gap: 6 * CQ,
    },
    headline(coverHeadline(data, copy), 8.8, 2.4)
  )
  return { palette: p, items }
}

/** How many events over one ticket punched once per event, or the one event. */
export const eventsStill: StillOf = ({ data, copy, f }) => {
  const p = PALETTE.events
  const only = data.mine.length === 1 ? data.mine[0] : null
  if (only) {
    return {
      palette: p,
      items: [
        eyebrow(copy.events.oneEyebrow, p),
        headline(only.name, 9, 2, 1.04),
        {
          kind: "print",
          h: 40 * CQ,
          gap: 9 * CQ,
          prints: [{ paint: stubTicket(f.stub(only.date)), soft: 0.45 }],
        },
        line(fill(copy.events.oneLine, { date: f.date(only.date) }), p, 8),
      ],
    }
  }
  return {
    palette: p,
    items: [
      eyebrow(copy.events.eyebrow, p),
      number(f.count(data.events), 28),
      unit(fill(copy.events.unit, { year: data.year })),
      {
        kind: "print",
        h: 38 * CQ,
        gap: 8 * CQ,
        prints: [{ paint: punchedTicket(data.events), soft: 0.45 }],
      },
      line(eventsLine(data, copy, f), p, 6),
    ],
  }
}

/** How many people, then the rooms with the most new faces, face up. */
export const peopleStill: StillOf = ({ data, copy, f }) => {
  const p = PALETTE.people
  const single = data.mine.length === 1 ? data.mine[0] : null
  const rooms = single ? [] : topRooms(data)
  const items: StillItem[] = [
    eyebrow(copy.people.eyebrow, p),
    number(f.count(data.people), 26),
    unit(data.people === 1 ? copy.people.lineOne : copy.people.line),
  ]
  if (single) {
    items.push(line(fill(copy.people.single, { event: single.name }), p, 7))
  } else if (rooms.length > 0) {
    const gap = 3 * CQ
    const cw = (84 * CQ - gap * 2) / 3
    items.push(
      {
        kind: "text",
        text: copy.people.rooms,
        face: "accent",
        size: 4 * CQ,
        line: 5.6 * CQ,
        color: p.text,
        alpha: 0.8,
        gap: 7 * CQ,
      },
      {
        kind: "print",
        h: (cw * 7) / 5,
        gap: 3.4 * CQ,
        prints: [],
        draw: (ctx, box) =>
          rooms.forEach((room, i) =>
            drawCard(
              ctx,
              { x: box.x + i * (cw + gap), y: box.y, w: cw, h: box.h },
              room,
              { palette: p, copy, f }
            )
          ),
      }
    )
  }
  return { palette: p, items }
}

/** One room's card, face up: how many new people, then where and when. */
function drawCard(
  ctx: CanvasRenderingContext2D,
  b: Box,
  room: WrappedEvent,
  { palette, copy, f }: { palette: Palette; copy: WrappedContent; f: Formats }
) {
  const pad = 2.6 * CQ
  ctx.shadowColor = "rgb(0 0 0 / 0.7)"
  ctx.shadowBlur = 6 * CQ
  ctx.shadowOffsetY = 2 * CQ
  ctx.globalAlpha = 1
  ctx.fillStyle = "#120f1d"
  ctx.beginPath()
  ctx.roundRect(b.x, b.y, b.w, b.h, 2.6 * CQ)
  ctx.fill()
  ctx.shadowColor = "transparent"
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  // The face's faint dots, on the grid of the card's own corner.
  ctx.save()
  ctx.clip()
  ctx.fillStyle = "rgb(255 255 255 / 0.06)"
  for (let y = b.y + 4; y < b.y + b.h; y += 8) {
    for (let x = b.x + 4; x < b.x + b.w; x += 8) {
      ctx.beginPath()
      ctx.arc(x, y, 1.2, 0, TAU)
      ctx.fill()
    }
  }
  ctx.restore()

  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  const met = 7.4 * CQ
  setType(ctx, {
    face: "display",
    weight: 700,
    size: met,
    tracking: -0.05,
    color: "#fff",
  })
  ctx.fillText(
    room.met === 1
      ? copy.people.metOne
      : fill(copy.people.met, { n: f.count(room.met) }),
    b.x + pad,
    b.y + pad
  )
  setType(ctx, {
    face: "accent",
    size: 2.8 * CQ,
    color: palette.text,
    alpha: 0.8,
  })
  ctx.fillText(copy.people.newFaces, b.x + pad, b.y + pad + met + CQ)

  // From the foot up: the date, then the name in at most three lines.
  const date = 2.7 * CQ
  const dateTop = b.y + b.h - pad - date
  setType(ctx, { face: "accent", size: date, color: palette.text, alpha: 0.7 })
  ctx.fillText(f.stub(room.date), b.x + pad, dateTop)
  const size = 3.1 * CQ
  const lh = size * 1.15
  setType(ctx, { face: "sans", weight: 600, size, color: "#fff" })
  const lines = clamp(
    ctx,
    wrap(ctx, room.name, b.w - pad * 2),
    3,
    b.w - pad * 2
  )
  const top = dateTop - CQ - lines.length * lh
  lines.forEach((text, i) =>
    ctx.fillText(text, b.x + pad, top + i * lh + (lh - size) / 2)
  )
}

/** At most `n` lines, the last one ending in an ellipsis when cut. */
function clamp(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  n: number,
  width: number
) {
  if (lines.length <= n) return lines
  const kept = lines.slice(0, n)
  let last = kept[n - 1]
  while (last.includes(" ") && ctx.measureText(`${last}…`).width > width)
    last = last.slice(0, last.lastIndexOf(" "))
  kept[n - 1] = `${last}…`
  return kept
}

/** How many of this person's events one other member was at, as dots. */
export const twinStill: StillOf = ({ data, copy, f }) => {
  const p = PALETTE.twin
  const rooms = roomDots(data.mine.map((e) => e.twin))
  return {
    palette: p,
    items: [
      eyebrow(copy.twin.eyebrow, p),
      number(f.count(data.twin), 28),
      unit(fill(copy.twin.unit, { events: f.count(data.events) })),
      {
        kind: "print",
        w: 80 * CQ,
        h: 34 * CQ,
        gap: 8 * CQ,
        prints: [{ paint: rooms.paint, soft: 0.4 }],
      },
      line(copy.twin.line, p, 7),
    ],
  }
}

/** The busiest month among the twelve, the community's in shadow. */
export const monthStill: StillOf = ({ data, copy, f }) => {
  const lines = monthLines(data, copy, f)
  const best = busiestMonth(data)
  if (!lines || !best) return null
  const p = PALETTE.month
  const bars = monthBars(monthsOf(data), best)
  return {
    palette: p,
    items: [
      eyebrow(copy.month.eyebrow, p),
      headline(lines.headline, 10),
      {
        kind: "print",
        h: 62 * CQ,
        gap: 9 * CQ,
        prints: [
          { paint: bars.paint, soft: 0.45 },
          { paint: bars.glow, soft: 2.2 },
        ],
      },
      {
        kind: "spread",
        h: 4.4 * CQ,
        gap: 2.4 * CQ,
        texts: Array.from({ length: 12 }, (_, m) => f.monthLetter(m)),
        lit: best.month,
        type: { face: "accent", size: 3.6 * CQ, color: p.text },
      },
      line(lines.line, p, 7),
    ],
  }
}

/** The week as a wheel, the day this person owns lit. */
export const dayStill: StillOf = ({ data, copy, f }) => {
  const owned = ownedDay(data)
  if (!owned) return null
  const p = PALETTE.day
  const days = weekdaysOf(data)
  const wheel = weekWheel(days, owned)
  // The wheel sits 8% inside the ring of day names, as on screen.
  const inset = (paint: Painter) => within(paint, 8, 8, 84, 84)
  return {
    palette: p,
    items: [
      eyebrow(copy.day.eyebrow, p),
      headline(
        capitalize(fill(copy.day.headline, { days: copy.days[owned.day] })),
        10
      ),
      {
        kind: "print",
        w: 84 * CQ,
        h: 84 * CQ,
        gap: 5 * CQ,
        prints: [
          { paint: inset(wheel.paint), soft: 0.45 },
          { paint: inset(wheel.glow), soft: 2.2 },
          { paint: inset(wheel.hub), soft: 0.6 },
        ],
        draw: (ctx, b) => {
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          for (const d of days) {
            const a = dayAngle(d.day)
            const lit = d.day === owned.day
            setType(ctx, {
              face: "accent",
              size: 4 * CQ,
              color: lit ? "#fff" : p.text,
              alpha: lit ? 1 : 0.55,
            })
            ctx.fillText(
              f.weekdayShort(d.day),
              b.x + b.w * (0.5 + 0.475 * Math.cos(a)),
              b.y + b.h * (0.5 + 0.475 * Math.sin(a))
            )
          }
        },
      },
      line(
        fill(copy.day.line, {
          n: owned.mine,
          events: data.events,
          day: f.weekday(owned.day),
        }),
        p,
        6
      ),
    ],
  }
}

/** The longest run of weeks, as a flame beside its count. */
export const streakStill: StillOf = ({ data, copy, f }) => {
  const streak = bestStreak(data)
  if (!streak) return null
  const p = PALETTE.streak
  // Flame 50 and count 30 with 3 between, in hundredths of the 83-wide row.
  const row = 83
  return {
    palette: p,
    items: [
      eyebrow(copy.streak.eyebrow, p),
      {
        kind: "print",
        w: row * CQ,
        h: 60 * CQ,
        gap: 5 * CQ,
        prints: [
          { paint: within(paintFlame, 0, 0, (50 / row) * 100, 100), soft: 0.6 },
          {
            paint: within(
              paintText(String(streak.weeks)),
              (53 / row) * 100,
              0,
              (30 / row) * 100,
              100
            ),
            soft: 1,
          },
        ],
      },
      {
        kind: "text",
        text: copy.streak.unit,
        face: "display",
        weight: 700,
        size: 7 * CQ,
        line: 7.35 * CQ,
        tracking: -0.04,
        color: "#fff",
        gap: 5 * CQ,
        balance: true,
      },
      line(streakLine(streak, copy, f), p, 6),
    ],
  }
}

/**
 * The summary: who this person was, the year in dots and the ledger, the
 * image most people will post.
 */
export const summaryStill: StillOf = ({ data, copy, f }) => {
  const s = copy.summary
  const p = PALETTE.cover
  const identity = identityOf(data, copy)
  const byline = identity
    ? data.name
      ? fill(s.byline, { name: data.name, year: data.year })
      : fill(s.bylineAnon, { year: data.year })
    : data.name
  const dots = yearDots(data)
  const rule: StillItem = {
    kind: "print",
    h: 8,
    gap: 0,
    prints: [{ paint: paintRule, snap: true, soft: 0.3 }],
  }
  const items: StillItem[] = []
  if (byline) {
    items.push({
      kind: "text",
      text: byline,
      face: "accent",
      size: 4.4 * CQ,
      line: 5.4 * CQ,
      color: p.text,
      alpha: 0.85,
    })
  }
  items.push(
    headline(
      identity ?? fill(s.title, { year: data.year }),
      9.6,
      byline ? 2 : 0
    ),
    {
      kind: "print",
      h: dots.height * CQ,
      gap: 6 * CQ,
      prints: [
        { paint: dots.paint, soft: 0.4 },
        { paint: dots.glow, soft: 1.8 },
      ],
    },
    {
      kind: "spread",
      h: 4.4 * CQ,
      gap: 1.6 * CQ,
      texts: Array.from({ length: 12 }, (_, m) => f.monthLetter(m)),
      lit: hasMonth(data) ? busiestMonth(data)?.month : undefined,
      type: { face: "accent", size: 3.6 * CQ, color: p.text },
    },
    { ...rule, gap: 5 * CQ },
    ...summaryFigures(data, copy, f).map((fig, i): StillItem => ({
      kind: "pair",
      h: 8.6 * CQ,
      gap: i === 0 ? 1.4 * CQ : 0,
      left: fig.label,
      right: fig.value,
      l: { face: "accent", size: 4 * CQ, color: p.text, alpha: 0.85 },
      r: {
        face: "display",
        weight: 700,
        size: 6 * CQ,
        tracking: -0.04,
        color: "#fff",
      },
    })),
    { ...rule, gap: 1.4 * CQ },
    {
      kind: "text",
      text: s.footer,
      face: "accent",
      size: 3.6 * CQ,
      color: p.text,
      alpha: 0.7,
      gap: 5 * CQ,
    }
  )
  return { palette: p, items }
}
