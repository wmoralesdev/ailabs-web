import { useEffect, useMemo, useRef, useState } from "react"

import { useReducedMotion } from "./canvas"
import {
  bestStreak,
  busiestMonth,
  capitalize,
  fill,
  hasMonth,
  hasStreak,
  hasTwin,
  identityOf,
  monthsOf,
  ownedDay,
  summaryFigures,
  topRooms,
  typicalMonth,
  weekdaysOf,
} from "./data"
import type { Formats, WrappedEvent } from "./data"
import { useEntrance, Words } from "./motion"
import type { Story, StoryProps } from "./player"
import { PrintStage, paintText, pill } from "./print"
import type { Print } from "./print"
import { renderSummary } from "./share-image"
import {
  dayAngle,
  paintFlame,
  paintRule,
  paintTear,
  punchedTicket,
  roomDots,
  ruleDelay,
  ticket,
  weekWheel,
  yearDots,
} from "./shapes"
import { MarkStage, Sheet, accent, display } from "./sheet"
import { PALETTE } from "./waves"
import type { Palette } from "./waves"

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
const unitClass =
  "mt-[3.5cqw] text-[5.4cqw] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-white"

/** A printed number, settling into its slot like the hero mark. */
const printedNumber = (
  slot: Print["slot"],
  text: string,
  delay = 0.2
): Print => ({
  slot,
  paint: paintText(text),
  motion: "settle",
  soft: 1,
  delay: () => delay,
})

/** A dotted rule, one row of the grid, running in from the left. */
const printedRule = (slot: Print["slot"], start: number): Print => ({
  slot,
  paint: paintRule,
  snap: true,
  soft: 0.3,
  motion: "grow",
  delay: ruleDelay(start),
})

/** One cell tall, so a rule lands on one row of dots. */
const ruleClass = "h-[8px] w-full"

/* ---------- Portada ---------- */

/** The landing hero's mark, printed live, then the greeting. */
function Cover({ data, copy }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const year = data.year
  const headline = data.name
    ? fill(copy.cover.headline, { name: data.name, year })
    : fill(copy.cover.headlineAnon, { year })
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
          {copy.cover.lead}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Tus eventos ---------- */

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
    return [
      printedNumber(number, f.count(data.events)),
      {
        slot: hand,
        paint: punchedTicket(data.events),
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
        <p className={unitClass} style={display}>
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

/**
 * The rooms where this person met the most new people, dealt face down
 * like a pack of cards and turned over one by one. A tap turns one early;
 * under reduced motion they lie face up from the start.
 */
function RoomCards({
  rooms,
  palette,
  copy,
  f,
}: {
  rooms: WrappedEvent[]
  palette: Palette
  copy: StoryProps["copy"]
  f: Formats
}) {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState<boolean[]>(() => rooms.map(() => false))
  const turn = (i: number) =>
    setOpen((o) => o.map((v, j) => (j === i ? true : v)))
  useEffect(() => {
    if (reduced) {
      setOpen(rooms.map(() => true))
      return
    }
    const timers = rooms.map((_, i) =>
      window.setTimeout(() => turn(i), 1700 + i * 700)
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [rooms, reduced])
  const hidden = open.some((v) => !v)
  return (
    <>
      <ol className="relative z-[15] mt-[3.4cqw] grid w-full grid-cols-3 gap-[3cqw] [perspective:120cqw]">
        {rooms.map((room, i) => (
          <li key={`${room.date}-${room.name}`} data-enter>
            <button
              type="button"
              onClick={() => turn(i)}
              aria-label={fill(copy.people.card, {
                event: room.name,
                date: f.date(room.date),
                n: f.count(room.met),
              })}
              className="relative block aspect-[5/7] w-full cursor-pointer rounded-[2.6cqw] transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.25,1.15)] outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black motion-reduce:transition-none"
              style={{ transform: open[i] ? "rotateY(180deg)" : "none" }}
            >
              {/* The back: the stock printed in the story's light, the mark in the middle. */}
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center overflow-hidden rounded-[2.6cqw] shadow-[0_2cqw_6cqw_-1cqw_rgb(0_0_0/0.7)] [backface-visibility:hidden]"
                style={{
                  backgroundColor: "#171127",
                  backgroundImage: `radial-gradient(circle, ${palette.stops[1]} 1.7px, transparent 2.2px)`,
                  backgroundSize: "8px 8px",
                }}
              >
                <span className="grid size-[13cqw] place-items-center rounded-full bg-[#09080e]">
                  <img
                    src="/brand/ailabs-iso-light.svg"
                    alt=""
                    className="h-[7cqw] w-auto"
                  />
                </span>
              </span>
              {/* The face: how many new people, then where. */}
              <span
                className="absolute inset-0 flex [transform:rotateY(180deg)] flex-col justify-between overflow-hidden rounded-[2.6cqw] bg-[#120f1d] p-[2.6cqw] text-left shadow-[0_2cqw_6cqw_-1cqw_rgb(0_0_0/0.7)] [backface-visibility:hidden]"
                style={{
                  backgroundImage: `radial-gradient(circle, rgb(255 255 255 / 0.06) 1.2px, transparent 1.6px)`,
                  backgroundSize: "8px 8px",
                }}
              >
                <span className="block">
                  <span
                    className="block text-[7.4cqw] leading-none font-bold tracking-[-0.05em] text-white"
                    style={display}
                  >
                    {room.met === 1
                      ? copy.people.metOne
                      : fill(copy.people.met, { n: f.count(room.met) })}
                  </span>
                  <span
                    className="mt-[1cqw] block text-[2.8cqw] leading-tight opacity-80"
                    style={{ ...accent, color: palette.text }}
                  >
                    {copy.people.newFaces}
                  </span>
                </span>
                <span className="block">
                  <span className="line-clamp-3 text-[3.1cqw] leading-[1.15] font-semibold text-white">
                    {room.name}
                  </span>
                  <span
                    className="mt-[1cqw] block text-[2.7cqw] opacity-70"
                    style={{ ...accent, color: palette.text }}
                  >
                    {f.stub(room.date)}
                  </span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p
        aria-hidden="true"
        className={`mt-[3cqw] text-[3.2cqw] transition-opacity duration-500 ${
          hidden ? "opacity-60" : "opacity-0"
        }`}
        style={accent}
      >
        {copy.people.flip}
      </p>
    </>
  )
}

/** How many people, then the rooms where most of them were new. */
function People({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const single = data.mine.length === 1 ? data.mine[0] : null
  const rooms = useMemo(() => (single ? [] : topRooms(data)), [data, single])
  useEntrance(scope)
  const p = PALETTE.people
  const prints = useMemo<Print[]>(
    () => [printedNumber(number, f.count(data.people))],
    [data, f]
  )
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
        <p className={unitClass} style={display}>
          <span className="sr-only">{f.count(data.people)} </span>
          <Words
            text={data.people === 1 ? copy.people.lineOne : copy.people.line}
          />
        </p>
        {single || rooms.length === 0 ? (
          single ? (
            <p data-enter className={`mt-[7cqw] ${lineClass}`}>
              {fill(copy.people.single, { event: single.name })}
            </p>
          ) : null
        ) : (
          <>
            <p
              data-enter
              className="mt-[7cqw] text-[4cqw] opacity-80"
              style={accent}
            >
              {copy.people.rooms}
            </p>
            <RoomCards rooms={rooms} palette={p} copy={copy} f={f} />
          </>
        )}
      </div>
    </Sheet>
  )
}

/* ---------- Alguien ---------- */

/**
 * The member who shared the most of this person's rooms, only counted:
 * how many, then every event of the year as a dot, lit where they were
 * there too.
 */
function Twin({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const dots = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.twin
  const prints = useMemo<Print[]>(() => {
    const rooms = roomDots(data.mine.map((e) => e.twin))
    return [
      printedNumber(number, f.count(data.twin)),
      {
        slot: dots,
        paint: rooms.paint,
        motion: "grow",
        soft: 0.4,
        delay: rooms.delay,
      },
    ]
  }, [data, f])
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className={eyebrowClass} style={accent}>
          {copy.twin.eyebrow}
        </p>
        <div
          ref={number}
          aria-hidden="true"
          className="mt-[2cqw] h-[28cqw] w-full"
        />
        <p className={unitClass} style={display}>
          <span className="sr-only">{f.count(data.twin)} </span>
          <Words
            text={fill(copy.twin.unit, { events: f.count(data.events) })}
          />
        </p>
        <div
          ref={dots}
          role="img"
          aria-label={fill(copy.twin.chart, {
            n: f.count(data.twin),
            events: f.count(data.events),
          })}
          className="mt-[8cqw] h-[34cqw] w-[80cqw]"
        />
        <p data-enter className={`mt-[7cqw] ${lineClass}`}>
          {copy.twin.line}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Créditos ---------- */

/**
 * The rough value of the credits taken home, printed, then the receipt
 * behind it: one line per tool with how many events added up to it and
 * its amount, a dotted rule, the total and the torn edge.
 */
function Credits({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const under = useRef<HTMLDivElement>(null)
  const tear = useRef<HTMLDivElement>(null)
  const tools = data.credits.tools
  useEntrance(scope)
  const p = PALETTE.credits
  const prints = useMemo<Print[]>(
    () => [
      printedNumber(number, f.count(data.credits.total)),
      printedRule(top, 0.8),
      printedRule(under, 1.2),
      {
        slot: tear,
        paint: paintTear,
        soft: 0.3,
        motion: "grow",
        delay: ruleDelay(1.4),
      },
    ],
    [data, f]
  )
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
          className="mt-[2cqw] h-[26cqw] w-full"
        />
        <p className={unitClass} style={display}>
          <span className="sr-only">${f.count(data.credits.total)} </span>
          <Words text={copy.credits.unit} />
        </p>
        <div
          ref={top}
          aria-hidden="true"
          className={`mt-[6cqw] ${ruleClass}`}
        />
        <ul
          aria-label={copy.credits.chart}
          className="mt-[2.4cqw] flex w-full flex-col gap-[2cqw] text-left"
        >
          {tools.map((t) => (
            <li
              key={t.tool}
              data-enter
              className="flex items-baseline gap-[3cqw] tabular-nums"
            >
              <span className="min-w-0 flex-1 text-[3.8cqw] leading-tight font-semibold text-white">
                {copy.credits.tools[t.tool]}
              </span>
              <span
                className="w-[10cqw] shrink-0 text-right text-[3.6cqw] opacity-70"
                style={accent}
              >
                {fill(copy.credits.times, { n: f.count(t.n) })}
              </span>
              <span
                className="w-[17cqw] shrink-0 text-right text-[4cqw]"
                style={accent}
              >
                ${f.count(t.usd)}
              </span>
            </li>
          ))}
        </ul>
        <div
          ref={under}
          aria-hidden="true"
          className={`mt-[2.4cqw] ${ruleClass}`}
        />
        <p
          data-enter
          className="mt-[2cqw] flex w-full items-baseline justify-between gap-[3cqw] tabular-nums"
        >
          <span className="text-left text-[3.8cqw]" style={accent}>
            {copy.credits.total}
          </span>
          <span
            className="text-[5cqw] font-bold tracking-[-0.04em] text-white"
            style={display}
          >
            ${f.count(data.credits.total)}
          </span>
        </p>
        <div
          ref={tear}
          aria-hidden="true"
          className="mt-[3cqw] h-[24px] w-full"
        />
        <p
          data-enter
          className="mt-[5cqw] max-w-[74cqw] text-[3.4cqw] leading-snug text-pretty opacity-70"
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
        <MonthLetters f={f} lit={best.month} className="mt-[2.4cqw]" />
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

/** The months' initials under a chart of twelve columns. */
function MonthLetters({
  f,
  lit,
  className,
}: {
  f: Formats
  lit: number | undefined
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={`grid w-full grid-cols-12 text-[3.6cqw] ${className ?? ""}`}
      style={accent}
    >
      {Array.from({ length: 12 }, (_, m) => (
        <span key={m} className={m === lit ? "text-white" : "opacity-55"}>
          {f.monthLetter(m)}
        </span>
      ))}
    </div>
  )
}

/* ---------- Tu día ---------- */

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
    const w = weekWheel(days, owned)
    return [
      {
        slot: wheel,
        paint: w.paint,
        motion: "grow",
        soft: 0.45,
        delay: w.delay,
      },
      {
        slot: wheel,
        paint: w.glow,
        motion: "grow",
        soft: 2.2,
        delay: (x, y, cw, ch) => w.delay(x, y, cw, ch) + 0.4,
      },
      {
        slot: wheel,
        paint: w.hub,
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
      printedNumber(number, String(weeks), 0.45),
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

/**
 * The year on one page, the one people share as an image: who this person
 * was (the first identity that fits), the year in dots (one per event,
 * stamped in the order they happened) and a ledger of the figures that
 * had a story of their own.
 */
function Summary({ data, copy, f }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const year = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const under = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.cover
  const s = copy.summary
  const figures = useMemo(() => summaryFigures(data, copy, f), [data, copy, f])
  const identity = identityOf(data, copy)
  const months = useMemo(() => monthsOf(data), [data])
  const best = hasMonth(data) ? busiestMonth(data)?.month : undefined
  const dots = useMemo(() => yearDots(data), [data])
  const prints = useMemo<Print[]>(
    () => [
      {
        slot: year,
        paint: dots.paint,
        motion: "grow",
        soft: 0.4,
        delay: dots.delay,
      },
      {
        slot: year,
        paint: dots.glow,
        motion: "grow",
        soft: 1.8,
        delay: () => dots.done + 0.2,
      },
      printedRule(top, 0.5),
      printedRule(under, 0.7),
    ],
    [dots]
  )
  const byline = data.name
    ? fill(s.byline, { name: data.name, year: data.year })
    : fill(s.bylineAnon, { year: data.year })
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className="text-[4.4cqw] opacity-85" style={accent}>
          {identity ? byline : data.name}
        </p>
        <h2
          className="mt-[2cqw] text-[9.6cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={identity ?? fill(s.title, { year: data.year })} />
        </h2>
        <div
          ref={year}
          aria-hidden="true"
          className="mt-[6cqw] w-full"
          style={{ height: `${dots.height}cqw` }}
        />
        <MonthLetters f={f} lit={best} className="mt-[1.6cqw]" />
        <ul className="sr-only" aria-label={s.chart}>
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
        <div
          ref={top}
          aria-hidden="true"
          className={`mt-[5cqw] ${ruleClass}`}
        />
        <dl className="mt-[1.4cqw] flex w-full flex-col">
          {figures.map((fig) => (
            <div
              key={fig.label}
              data-enter
              className="flex items-baseline justify-between gap-[4cqw] py-[1.3cqw]"
            >
              <dt
                className="min-w-0 text-left text-[4cqw] leading-tight opacity-85"
                style={accent}
              >
                {fig.label}
              </dt>
              <dd
                className="shrink-0 text-right text-[6cqw] leading-none font-bold tracking-[-0.04em] text-white"
                style={display}
              >
                {fig.value}
              </dd>
            </div>
          ))}
        </dl>
        <div
          ref={under}
          aria-hidden="true"
          className={`mt-[1.4cqw] ${ruleClass}`}
        />
        <p
          data-enter
          className="mt-[5cqw] text-[3.6cqw] opacity-70"
          style={accent}
        >
          {s.footer}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- the list ---------- */

export const STORIES: ReadonlyArray<Story> = [
  { id: "portada", Component: Cover },
  { id: "eventos", Component: Events },
  { id: "gente", Component: People, when: (data) => data.people > 0 },
  { id: "alguien", Component: Twin, when: hasTwin },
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
