import { createRef, useMemo, useRef } from "react"

import { TAU } from "./canvas"
import {
  bestStreak,
  busiestMonth,
  capitalize,
  fill,
  monthsOf,
  ownedDay,
  summaryFigures,
  topRooms,
  typicalMonth,
  weekdaysOf,
} from "./data"
import type { WrappedData } from "./data"
import { useEntrance, Words } from "./motion"
import type { Story, StoryProps } from "./player"
import { PrintStage, ink, paintText, pill, wedge } from "./print"
import type { Print } from "./print"
import { renderSummary } from "./share-image"
import { MarkStage, Sheet, accent, display } from "./sheet"
import { PALETTE } from "./waves"

/**
 * The `/wrapped` stories, one direction: night, the crossing waves at the
 * top and the foot, a headline in wide type and, under it, the year's data
 * printed in halftone with the weight of a poster. Every number and every
 * shape is dots on the same grid as the landing hero's mark; type stays
 * type. Slots in the layout tell the press where each print goes, so they
 * never sit inside elements that move on entrance.
 */

const eyebrowClass = "text-[5cqw] leading-tight opacity-90"
const lineClass =
  "max-w-[78cqw] text-[4.2cqw] leading-snug text-pretty opacity-90"

/* ---------- Portada ---------- */

/** The landing hero's mark, printed live, then the greeting. */
function Cover({ data, copy }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const year = data.year
  const headline = data.name
    ? fill(copy.cover.headline, { name: data.name, year })
    : fill(copy.cover.headlineAnon, { year })
  const lead = copy.cover.lead
  return (
    <Sheet
      palette={PALETTE.cover}
      className="justify-center"
      backdrop={<MarkStage palette={PALETTE.cover} />}
    >
      <div ref={scope} className="contents">
        <div
          data-halftone-slot
          aria-hidden="true"
          className="aspect-[278/324] w-[60cqw]"
        />
        <p
          data-enter
          className="mt-[6cqw] text-[4.4cqw] opacity-80"
          style={accent}
        >
          {fill(copy.cover.eyebrow, { year })}
        </p>
        <h1
          className="mt-[2.4cqw] text-[8.8cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={headline} />
        </h1>
        <p
          data-enter
          className="mt-[5cqw] max-w-[76cqw] text-[4.3cqw] leading-snug text-pretty opacity-85"
        >
          {lead}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Tus eventos ---------- */

/**
 * A ticket with a notch on each side where its stub tears off, `stub` of
 * the way along its long side.
 */
function ticket(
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
 * How many events, printed, over one ticket punched once per event.
 * A single event gets one large ticket with its date torn out of the dots
 * and its name as the headline.
 */
function Events({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.events
  const only = data.mine.length === 1 ? data.mine[0] : null
  const prints = useMemo<Print[]>(() => {
    if (only) {
      return [
        {
          slot: hand,
          paint: (g, w, h) => {
            ticket(g, w, h, { tone: 0.85 })
            // The date, torn out of the ticket's body.
            g.save()
            g.globalCompositeOperation = "destination-out"
            const bw = w * 0.72 * 0.84
            const bh = h * 0.5
            g.translate((w * 0.72 - bw) / 2, (h - bh) / 2)
            paintText(f.stub(only.date))(g, bw, bh)
            g.restore()
          },
          motion: "settle",
          soft: 0.45,
          delay: () => 0.4,
        },
      ]
    }
    // One ticket for the year, punched once per event in the order they
    // happened, like a card stamped at every door.
    const holes = Math.min(data.events, 24)
    const rows = holes <= 6 ? 1 : holes <= 14 ? 2 : 3
    const cols = Math.ceil(holes / rows)
    const body = 0.78
    return [
      {
        slot: number,
        paint: paintText(f.count(data.events)),
        motion: "settle",
        soft: 1,
        delay: () => 0.2,
      },
      {
        slot: hand,
        paint: (g, w, h) => {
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
            g.arc(
              pad * 0.7 + cw * (col + 0.5),
              pad + rh * (row + 0.5),
              r,
              0,
              TAU
            )
            g.fill()
          }
          g.restore()
        },
        motion: "grow",
        soft: 0.45,
        // The ticket prints from its stub end, the way it is read.
        delay: (x, _y, w) => 0.7 + (x / w) * 0.7,
      },
    ]
  }, [data, only, f])

  if (only) {
    return (
      <Sheet
        palette={p}
        className="justify-center"
        backdrop={<PrintStage palette={p} prints={prints} calm />}
      >
        <div ref={scope} className="contents">
          <p data-enter className={eyebrowClass} style={accent}>
            {copy.events.oneEyebrow}
          </p>
          <h2
            className="mt-[2cqw] text-[9cqw] leading-[1.04] font-bold tracking-[-0.05em] text-balance text-white"
            style={display}
          >
            <Words text={only.name} />
          </h2>
          <div
            ref={hand}
            aria-hidden="true"
            className="mt-[9cqw] h-[40cqw] w-full"
          />
          <p data-enter className={`mt-[8cqw] ${lineClass}`}>
            {fill(copy.events.oneLine, { date: f.date(only.date) })}
          </p>
        </div>
      </Sheet>
    )
  }

  const first = Number(data.mine[0].date.slice(5, 7)) - 1
  const last = Number(data.mine[data.mine.length - 1].date.slice(5, 7)) - 1
  const span =
    first === last
      ? fill(copy.events.lineSame, { month: f.month(first) })
      : capitalize(
          fill(copy.events.line, { first: f.month(first), last: f.month(last) })
        )
  const rank =
    data.events >= 3 && data.ahead >= 50
      ? ` ${fill(copy.events.rank, { pct: data.ahead })}`
      : ""
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.events.eyebrow}
        </p>
        <div
          ref={number}
          aria-hidden="true"
          className="mt-[2cqw] h-[28cqw] w-full"
        />
        <p
          className="mt-[3.5cqw] text-[5.4cqw] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-white"
          style={display}
        >
          <span className="sr-only">{f.count(data.events)} </span>
          <Words text={fill(copy.events.unit, { year: data.year })} />
        </p>
        <div
          ref={hand}
          aria-hidden="true"
          className="mt-[8cqw] h-[38cqw] w-full"
        />
        <p data-enter className={`mt-[6cqw] ${lineClass}`}>
          {span}
          {rank}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Gente ---------- */

/** How many people, then the rooms where most of them were new. */
function People({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const single = data.mine.length === 1 ? data.mine[0] : null
  const rooms = useMemo(() => (single ? [] : topRooms(data)), [data, single])
  const bars = useMemo(
    () => rooms.map(() => createRef<HTMLDivElement>()),
    [rooms]
  )
  useEntrance(scope)
  const p = PALETTE.people
  const prints = useMemo<Print[]>(() => {
    const most = rooms.at(0)?.met ?? 1
    return [
      {
        slot: number,
        paint: paintText(f.count(data.people)),
        motion: "settle",
        soft: 1,
        delay: () => 0.2,
      },
      ...rooms.map((room, i): Print => ({
        slot: bars[i],
        paint: (g, w, h) =>
          pill(g, 0, 0, w * (0.3 + 0.7 * (room.met / most)), h, {
            tone: 0.85 - i * 0.12,
          }),
        motion: "grow",
        soft: 0.5,
        delay: (x, _y, w) => 1.1 + i * 0.12 + (x / w) * 0.5,
      })),
    ]
  }, [data, rooms, bars, f])
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.people.eyebrow}
        </p>
        <div
          ref={number}
          aria-hidden="true"
          className="mt-[2cqw] h-[26cqw] w-full"
        />
        <p
          className="mt-[3.5cqw] text-[5.4cqw] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-white"
          style={display}
        >
          <span className="sr-only">{f.count(data.people)} </span>
          <Words
            text={data.people === 1 ? copy.people.lineOne : copy.people.line}
          />
        </p>
        {single ? (
          <p data-enter className={`mt-[7cqw] ${lineClass}`}>
            {fill(copy.people.single, { event: single.name })}
          </p>
        ) : (
          <>
            <p
              data-enter
              className="mt-[6cqw] self-start text-[4cqw] opacity-80"
              style={accent}
            >
              {copy.people.rooms}
            </p>
            <ol className="mt-[3cqw] flex w-full flex-col gap-[2.4cqw] text-left">
              {rooms.map((room, i) => (
                <li key={`${room.date}-${room.name}`}>
                  <div className="flex items-baseline justify-between gap-[3cqw]">
                    <span
                      data-enter
                      className="min-w-0 truncate text-[3.8cqw] font-semibold text-white"
                    >
                      {room.name}
                    </span>
                    <span
                      data-enter
                      className="shrink-0 text-[4.2cqw]"
                      style={accent}
                    >
                      {room.met === 1
                        ? copy.people.metOne
                        : fill(copy.people.met, { n: f.count(room.met) })}
                    </span>
                  </div>
                  <div
                    ref={bars[i]}
                    aria-hidden="true"
                    className="mt-[1cqw] h-[4cqw] w-full"
                  />
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Sheet>
  )
}

/* ---------- Créditos ---------- */

/**
 * The rough value of the credits taken home, in dollars, then one row per
 * tool it came from: its name, a bar printed to scale and the amount.
 */
function Credits({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const tools = data.credits.tools
  const bars = useMemo(
    () => tools.map(() => createRef<HTMLDivElement>()),
    [tools]
  )
  useEntrance(scope)
  const p = PALETTE.credits
  const prints = useMemo<Print[]>(() => {
    const most = tools.at(0)?.usd ?? 1
    return [
      {
        slot: number,
        paint: paintText(f.count(data.credits.total)),
        motion: "settle",
        soft: 1,
        delay: () => 0.2,
      },
      ...tools.map((t, i): Print => ({
        slot: bars[i],
        paint: (g, w, h) =>
          pill(g, 0, 0, Math.max(h * 1.4, w * (t.usd / most)), h, {
            tone: Math.max(0.4, 0.9 - i * 0.08),
          }),
        motion: "grow",
        soft: 0.5,
        delay: (x, _y, w) => 1 + i * 0.1 + (x / w) * 0.5,
      })),
    ]
  }, [data, tools, bars, f])
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.credits.eyebrow}
        </p>
        <div
          ref={number}
          aria-hidden="true"
          className="mt-[2cqw] h-[28cqw] w-full"
        />
        <p
          className="mt-[3.5cqw] text-[5.4cqw] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-white"
          style={display}
        >
          <span className="sr-only">${f.count(data.credits.total)} </span>
          <Words text={copy.credits.unit} />
        </p>
        <ul
          aria-label={copy.credits.chart}
          className="mt-[7cqw] flex w-full flex-col gap-[2.6cqw] text-left"
        >
          {tools.map((t, i) => (
            <li key={t.tool} className="flex items-center gap-[3cqw]">
              <span
                data-enter
                className="w-[29cqw] shrink-0 text-[3.6cqw] leading-tight font-semibold text-white"
              >
                {copy.credits.tools[t.tool]}
              </span>
              <div
                ref={bars[i]}
                aria-hidden="true"
                className="h-[5.6cqw] min-w-0 flex-1"
              />
              <span
                data-enter
                className="w-[13cqw] shrink-0 text-right text-[4.2cqw]"
                style={accent}
              >
                ${f.count(t.usd)}
              </span>
            </li>
          ))}
        </ul>
        <p
          data-enter
          className="mt-[7cqw] max-w-[74cqw] text-[3.4cqw] leading-snug text-pretty opacity-70"
        >
          {copy.credits.note}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Tu mes ---------- */

/** Every month as a bar: the community's in shadow, this person's lit. */
function Month({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const chart = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.month
  const months = useMemo(() => monthsOf(data), [data])
  const best = busiestMonth(data)
  const prints = useMemo<Print[]>(() => {
    const top = Math.max(1, ...months.map((m) => m.community))
    const bar = (w: number, h: number, i: number, count: number) => {
      const col = w / 12
      const bw = col * 0.78
      const bh = Math.max(bw, (h * count) / top)
      return [i * col + (col - bw) / 2, h - bh, bw, bh] as const
    }
    const grow = (x: number, y: number, w: number, h: number) =>
      0.7 + Math.floor(x / (w / 12)) * 0.06 + ((h - y) / h) * 0.6
    const lit = (m: number) => m === best?.month
    return [
      {
        slot: chart,
        paint: (g, w, h) => {
          months.forEach((m, i) => {
            pill(g, ...bar(w, h, i, m.community), { tone: 0.08, alpha: 0.3 })
            if (m.mine > 0) {
              pill(g, ...bar(w, h, i, m.mine), {
                tone: lit(m.month) ? 1 : 0.5,
              })
            }
          })
        },
        motion: "grow",
        soft: 0.45,
        delay: grow,
      },
      // The busiest month glows past its own edge.
      {
        slot: chart,
        paint: (g, w, h) => {
          if (best && lit(best.month))
            pill(g, ...bar(w, h, best.month, best.mine), {
              tone: 0.95,
              alpha: 0.6,
            })
        },
        motion: "grow",
        soft: 2.2,
        delay: (x, y, w, h) => grow(x, y, w, h) + 0.4,
      },
    ]
  }, [months, best])
  if (!best) return null
  const month = f.month(best.month)
  const headline = capitalize(fill(copy.month.headline, { month }))
  const typical = typicalMonth(data)
  const line = fill(typical > 0 ? copy.month.line : copy.month.lineQuiet, {
    n: best.mine,
    month,
    typical,
  })
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.month.eyebrow}
        </p>
        <h2
          className="mt-[2cqw] text-[10cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={headline} />
        </h2>
        <div
          ref={chart}
          aria-hidden="true"
          className="mt-[9cqw] h-[62cqw] w-full"
        />
        <div
          aria-hidden="true"
          className="mt-[2.4cqw] grid w-full grid-cols-12 text-[3.6cqw]"
          style={accent}
        >
          {months.map((m) => (
            <span
              key={m.month}
              className={m.month === best.month ? "text-white" : "opacity-55"}
            >
              {f.monthLetter(m.month)}
            </span>
          ))}
        </div>
        <ul className="sr-only" aria-label={copy.month.chart}>
          {months.map((m) => (
            <li key={m.month}>
              {fill(copy.month.bar, {
                month: f.month(m.month),
                mine: m.mine,
                all: m.community,
              })}
            </li>
          ))}
        </ul>
        <p data-enter className={`mt-[7cqw] ${lineClass}`}>
          {line}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Tu día ---------- */

/** Where a weekday's wedge points: Monday at the top, then clockwise. */
const dayAngle = (day: number) => -Math.PI / 2 + (day * TAU) / 7

/**
 * The week as a wheel: one wedge per weekday, as long as this person's
 * events that day against the day they own, whose count is printed in the
 * hub. Days without events leave their place empty.
 */
function Day({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const wheel = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.day
  const days = useMemo(() => weekdaysOf(data), [data])
  const owned = ownedDay(data)
  const prints = useMemo<Print[]>(() => {
    if (!owned) return []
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
    const outward = (x: number, y: number, w: number, h: number) => {
      const dx = x - w / 2
      const dy = y - h / 2
      const turn = (Math.atan2(dy, dx) + Math.PI / 2 + TAU) % TAU
      const day = Math.round(turn / (TAU / 7)) % 7
      const { rim, hub } = geometry(w, h)
      return 0.8 + day * 0.08 + ((Math.hypot(dx, dy) - hub) / (rim - hub)) * 0.6
    }
    return [
      {
        slot: wheel,
        paint: (g, w, h) => {
          // The whole week, dim, so the lit wedges read as a dial.
          for (let day = 0; day < 7; day++)
            arm(g, w, h, day, 1, { tone: 0.28, alpha: 0.4 })
          for (const d of days) {
            if (d.mine > 0)
              arm(g, w, h, d.day, Math.max(0.16, d.mine / owned.mine), {
                tone: d.day === owned.day ? 1 : 0.5,
              })
          }
        },
        motion: "grow",
        soft: 0.45,
        delay: outward,
      },
      // The owned day glows past its own edge.
      {
        slot: wheel,
        paint: (g, w, h) =>
          arm(g, w, h, owned.day, 1, { tone: 0.95, alpha: 0.5 }),
        motion: "grow",
        soft: 2.2,
        delay: (x, y, w, h) => outward(x, y, w, h) + 0.4,
      },
      // The count for the owned day, in the hub.
      {
        slot: wheel,
        paint: (g, w, h) => {
          const { hub } = geometry(w, h)
          const bw = hub * 1.6
          const bh = hub * 1.2
          g.save()
          g.translate(w / 2 - bw / 2, h / 2 - bh / 2)
          paintText(String(owned.mine))(g, bw, bh)
          g.restore()
        },
        motion: "settle",
        soft: 0.6,
        delay: () => 0.3,
      },
    ]
  }, [days, owned])
  if (!owned) return null
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.day.eyebrow}
        </p>
        <h2
          className="mt-[2cqw] text-[10cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words
            text={capitalize(
              fill(copy.day.headline, { days: copy.days[owned.day] })
            )}
          />
        </h2>
        <div
          aria-hidden="true"
          className="relative mt-[5cqw] aspect-square w-[84cqw]"
        >
          <div ref={wheel} className="absolute inset-[8%]" />
          {days.map((d) => {
            const a = dayAngle(d.day)
            return (
              <span
                key={d.day}
                data-enter
                className={`absolute -translate-x-1/2 -translate-y-1/2 text-[4cqw] ${
                  d.day === owned.day ? "text-white" : "opacity-55"
                }`}
                style={{
                  ...accent,
                  left: `${50 + 47.5 * Math.cos(a)}%`,
                  top: `${50 + 47.5 * Math.sin(a)}%`,
                }}
              >
                {f.weekdayShort(d.day)}
              </span>
            )
          })}
        </div>
        <ul className="sr-only" aria-label={copy.day.chart}>
          {days.map((d) => (
            <li key={d.day}>
              {fill(copy.day.spoke, {
                day: f.weekday(d.day),
                mine: d.mine,
                all: d.community,
              })}
            </li>
          ))}
        </ul>
        <p data-enter className={`mt-[6cqw] ${lineClass}`}>
          {fill(copy.day.line, {
            n: owned.mine,
            events: data.events,
            day: f.weekday(owned.day),
          })}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Racha ---------- */

/**
 * A flame drawn for the press, the same on every device (an emoji is not):
 * a tongue with a lick to one side, dim at the tip and brightest in its
 * core.
 */
function paintFlame(g: CanvasRenderingContext2D, w: number, h: number) {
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

/** The longest run of weeks in a row, as a flame and its count. */
function Streak({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const flame = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.streak
  const streak = bestStreak(data)
  const weeks = streak?.weeks ?? 0
  const prints = useMemo<Print[]>(
    () => [
      {
        slot: flame,
        paint: paintFlame,
        motion: "settle",
        soft: 0.6,
        delay: () => 0.15,
      },
      {
        slot: number,
        paint: paintText(String(weeks)),
        motion: "settle",
        soft: 1,
        delay: () => 0.45,
      },
    ],
    [weeks]
  )
  if (!streak) return null
  const span = f.span(streak.first, streak.last)
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.streak.eyebrow}
        </p>
        <div
          aria-hidden="true"
          className="mt-[5cqw] flex h-[60cqw] w-full items-stretch justify-center gap-[3cqw]"
        >
          <div ref={flame} className="w-[50cqw]" />
          <div ref={number} className="w-[30cqw]" />
        </div>
        <p
          className="mt-[5cqw] text-[7cqw] leading-[1.05] font-bold tracking-[-0.04em] text-balance text-white"
          style={display}
        >
          <span className="sr-only">{weeks} </span>
          <Words text={copy.streak.unit} />
        </p>
        <p data-enter className={`mt-[6cqw] ${lineClass}`}>
          {streak.weekday === null
            ? fill(copy.streak.lineAny, { span })
            : fill(copy.streak.line, { span, day: f.weekday(streak.weekday) })}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Resumen ---------- */

/** The year in four figures: the page people share as an image. */
function Summary({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const slots = useMemo(
    () => Array.from({ length: 4 }, () => createRef<HTMLDivElement>()),
    []
  )
  useEntrance(scope)
  const p = PALETTE.cover
  const figures = useMemo(() => summaryFigures(data, copy, f), [data, copy, f])
  const prints = useMemo<Print[]>(
    () =>
      figures.map((fig, i) => ({
        slot: slots[i],
        paint: paintText(fig.value, { align: "start" }),
        motion: "settle",
        soft: 0.6,
        delay: () => 0.35 + i * 0.15,
      })),
    [figures, slots]
  )
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        {data.name ? (
          <p data-enter className="text-[4.6cqw] opacity-85" style={accent}>
            {data.name}
          </p>
        ) : null}
        <h2
          className="mt-[2.4cqw] text-[8.4cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={fill(copy.summary.title, { year: data.year })} />
        </h2>
        <dl className="mt-[8cqw] flex w-full flex-col gap-[4cqw]">
          {figures.map((fig, i) => (
            <div
              key={fig.label}
              className="flex flex-row-reverse items-center justify-end gap-[4cqw]"
            >
              <dt
                data-enter
                className="min-w-0 flex-1 text-left text-[4.4cqw] leading-tight opacity-90"
                style={accent}
              >
                {fig.label}
              </dt>
              <dd className="w-[54cqw] shrink-0">
                <div
                  ref={slots[i]}
                  aria-hidden="true"
                  className="h-[19cqw] w-full"
                />
                <span className="sr-only">{fig.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p
          data-enter
          className="mt-[9cqw] text-[3.8cqw] opacity-70"
          style={accent}
        >
          {copy.summary.footer}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- the list ---------- */

/** Three weeks in a row or more; two is not a streak worth a page. */
const hasStreak = (data: WrappedData) => (bestStreak(data)?.weeks ?? 0) >= 3

/** A month with two events or more stands out; one event a month does not. */
const hasMonth = (data: WrappedData) => (busiestMonth(data)?.mine ?? 0) >= 2

export const STORIES: ReadonlyArray<Story> = [
  { id: "portada", Component: Cover },
  { id: "eventos", Component: Events },
  { id: "gente", Component: People, when: (data) => data.people > 0 },
  {
    id: "creditos",
    Component: Credits,
    when: (data) => data.credits.total > 0,
  },
  { id: "mes", Component: Month, when: hasMonth },
  { id: "dia", Component: Day, when: (data) => ownedDay(data) !== null },
  { id: "racha", Component: Streak, when: hasStreak },
  { id: "resumen", Component: Summary, image: renderSummary },
]
