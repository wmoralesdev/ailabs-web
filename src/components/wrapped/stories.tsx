import "@fontsource-variable/unbounded"
import "@fontsource-variable/jetbrains-mono"

import { createRef, useMemo, useRef } from "react"

import { HalftoneCanvas } from "@/components/halftone/halftone-canvas"

import { wrappedCopy as copy } from "./copy"
import {
  bestStreak,
  busiestMonth,
  capitalize,
  formatCount,
  monthLabel,
  monthLetter,
  monthsOf,
  spanLabel,
  topRooms,
  typicalMonth,
} from "./data"
import { useEntrance, Words } from "./motion"
import type { Story, StoryProps } from "./player"
import { CELL, PrintStage, paintEmoji, paintText, pill } from "./print"
import type { Print } from "./print"
import { Sheet, display, mono } from "./sheet"
import { PALETTE } from "./waves"

/**
 * The `/wrapped` stories, one direction: night, the crossing waves at the
 * top and the foot, a headline in wide type and, under it, the year's data
 * printed in halftone with the weight of a poster. Every number and every
 * shape is dots on the same grid as the landing hero's mark; type stays
 * type. Slots in the layout tell the press where each print goes, so they
 * never sit inside elements that move on entrance.
 */

/* ---------- Portada ---------- */

/** The landing hero's mark, printed live, then the greeting. */
function Cover({ data }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const p = PALETTE.cover
  return (
    <Sheet
      palette={p}
      calm={false}
      className="justify-center"
      backdrop={
        <>
          <PrintStage palette={p} />
          <HalftoneCanvas
            src="/brand/ailabs-iso-dark.svg"
            cell={CELL}
            rest={0}
            story
            className="absolute inset-0 [--ht-accent:#8f7bff] [--ht-faint:transparent] [--ht-ink:#e4ddff] [--ht-ramp:off]"
          />
        </>
      }
    >
      <div ref={scope} className="contents">
        <div
          data-halftone-slot
          aria-hidden="true"
          className="aspect-[278/324] w-[60cqw]"
        />
        <p
          data-enter
          className="mt-[6cqw] text-[3.4cqw] tracking-wide opacity-75"
          style={mono}
        >
          {copy.cover.eyebrow}
        </p>
        <h1
          className="mt-[2.4cqw] text-[8.8cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={copy.cover.headline(data.name)} />
        </h1>
        <p
          data-enter
          className="mt-[5cqw] max-w-[76cqw] text-[4.3cqw] leading-snug text-pretty opacity-85"
        >
          {copy.cover.lead(formatCount(data.events), formatCount(data.people))}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Gente ---------- */

/** How many people, then the rooms where most of them were new. */
function People({ data }: StoryProps) {
  const scope = useRef<HTMLDivElement>(null)
  const number = useRef<HTMLDivElement>(null)
  const rooms = useMemo(() => topRooms(data), [data])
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
        paint: paintText(formatCount(data.people)),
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
  }, [data, rooms, bars])
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className="text-[4.2cqw] opacity-85">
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
          <span className="sr-only">{formatCount(data.people)} </span>
          <Words text={copy.people.line} />
        </p>
        <p
          data-enter
          className="mt-[6cqw] self-start text-[3cqw] tracking-[0.14em] uppercase opacity-70"
          style={mono}
        >
          {copy.people.rooms}
        </p>
        <ol className="mt-[3cqw] flex w-full flex-col gap-[2.4cqw] text-left">
          {rooms.map((room, i) => (
            <li key={room.date}>
              <div className="flex items-baseline justify-between gap-[3cqw]">
                <span
                  data-enter
                  className="text-[3.8cqw] font-semibold text-white"
                >
                  {room.name}
                </span>
                <span data-enter className="text-[3.2cqw]" style={mono}>
                  {copy.people.met(formatCount(room.met))}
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
      </div>
    </Sheet>
  )
}

/* ---------- Tu mes ---------- */

/** Every month as a bar: the community's in shadow, this person's lit. */
function Month({ data }: StoryProps) {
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
    return [
      {
        slot: chart,
        paint: (g, w, h) => {
          months.forEach((m, i) => {
            pill(g, ...bar(w, h, i, m.community), { tone: 0.08, alpha: 0.3 })
            if (m.mine > 0) {
              pill(g, ...bar(w, h, i, m.mine), {
                tone: m.month === best?.month ? 1 : 0.5,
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
          if (best)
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
  const month = monthLabel(best.month, data.year)
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className="text-[4.2cqw] opacity-85">
          {copy.month.eyebrow}
        </p>
        <h2
          className="mt-[2cqw] text-[10cqw] leading-[1.02] font-bold tracking-[-0.05em] text-balance text-white"
          style={display}
        >
          <Words text={copy.month.headline(capitalize(month))} />
        </h2>
        <div
          ref={chart}
          aria-hidden="true"
          className="mt-[9cqw] h-[62cqw] w-full"
        />
        <div
          aria-hidden="true"
          className="mt-[2.4cqw] grid w-full grid-cols-12 text-[2.8cqw]"
          style={mono}
        >
          {months.map((m) => (
            <span
              key={m.month}
              className={m.month === best.month ? "text-white" : "opacity-55"}
            >
              {monthLetter(m.month, data.year)}
            </span>
          ))}
        </div>
        <ul className="sr-only" aria-label={copy.month.chart}>
          {months.map((m) => (
            <li key={m.month}>
              {copy.month.bar(
                monthLabel(m.month, data.year),
                m.mine,
                m.community
              )}
            </li>
          ))}
        </ul>
        <p
          data-enter
          className="mt-[7cqw] max-w-[78cqw] text-[4.2cqw] leading-snug text-pretty opacity-90"
        >
          {copy.month.line(best.mine, month, typicalMonth(data))}
        </p>
      </div>
    </Sheet>
  )
}

/* ---------- Racha ---------- */

/** The longest run of weeks in a row, as a flame and its count. */
function Streak({ data }: StoryProps) {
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
        paint: paintEmoji("🔥"),
        tone: "luma",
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
  return (
    <Sheet
      palette={p}
      className="justify-center"
      backdrop={<PrintStage palette={p} prints={prints} calm />}
    >
      <div ref={scope} className="contents">
        <p data-enter className="text-[4.2cqw] opacity-85">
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
          <Words text={copy.streak.unit(weeks)} />
        </p>
        <p
          data-enter
          className="mt-[6cqw] max-w-[78cqw] text-[4.2cqw] leading-snug text-pretty opacity-90"
        >
          {copy.streak.line(
            spanLabel(streak.first, streak.last),
            streak.weekday
          )}
        </p>
      </div>
    </Sheet>
  )
}

export const STORIES: ReadonlyArray<Story> = [
  { id: "portada", Component: Cover },
  { id: "gente", Component: People },
  { id: "mes", Component: Month },
  { id: "racha", Component: Streak },
]
