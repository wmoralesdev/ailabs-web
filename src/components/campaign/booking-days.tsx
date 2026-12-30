import { useRef } from "react"
import type { KeyboardEvent } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"

import type { BookerContent, Locale } from "@/content"
import { longDate, monthsLabel, upperFirst } from "@/lib/booking-format"
import { isWeekend, monthId } from "@/lib/booking-weeks"
import { dayKey } from "@/lib/cal-booking"
import type { SlotsByDay } from "@/lib/cal-booking"
import { cn } from "@/lib/utils"

type BookingDaysProps = {
  locale: Locale
  copy: BookerContent
  /** The weeks on screen, Monday first; empty until the first one is known. */
  weeks: ReadonlyArray<ReadonlyArray<Date>>
  days: SlotsByDay
  /** Months still being asked for; their days wait instead of reading as full. */
  pendingMonths: ReadonlySet<string>
  /** The times could not be loaded; the empty weeks stop pulsing. */
  failed: boolean
  selected?: string
  onSelect: (key: string) => void
  onPrevious?: () => void
  onNext?: () => void
}

const navButtonClassName =
  "press inline-flex size-11 items-center justify-center rounded-full text-snow transition-[background-color,opacity,transform] hover:bg-snow/12 disabled:pointer-events-none disabled:opacity-30"

const tileClassName =
  "relative grid h-14 w-full place-items-center rounded-2xl text-lg tabular-nums lg:h-[clamp(2.75rem,7.4vh,4.5rem)] lg:text-xl lg:[@media(max-height:50rem)]:h-[max(2.625rem,6.6vh)]"

const STEPS: Partial<Record<string, { by: number; row?: boolean }>> = {
  ArrowLeft: { by: -1 },
  ArrowRight: { by: 1 },
  ArrowUp: { by: -1, row: true },
  ArrowDown: { by: 1, row: true },
}

/**
 * The booker's calendar: a few weeks in a row from the first one with times,
 * Monday to Friday. Saturday and Sunday join only when a time falls on them,
 * which happens to visitors in far time zones. The arrow keys move between
 * the days that have times; only the chosen one is a tab stop.
 */
function BookingDays({
  locale,
  copy,
  weeks,
  days,
  pendingMonths,
  failed,
  selected,
  onSelect,
  onPrevious,
  onNext,
}: BookingDaysProps) {
  const grid = useRef<HTMLDivElement>(null)
  const weekend = weeks.some((week) =>
    week.some((date) => isWeekend(date) && dayKey(date) in days)
  )
  const shown = weeks.map((week) => (weekend ? week : week.slice(0, 5)))
  const flat = shown.flat()
  const columns = weekend ? "grid-cols-7" : "grid-cols-5"
  const label =
    flat.length > 0
      ? monthsLabel(flat[0], flat[flat.length - 1], locale)
      : undefined
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, options)
  const weekday = format({ weekday: "short" })
  const weekdayLong = format({ weekday: "long" })
  const monthShort = format({ month: "short" })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = STEPS[event.key]
    const from = flat.findIndex((date) => dayKey(date) === selected)
    if (!move || from < 0) return
    event.preventDefault()
    const stride = move.by * (move.row ? shown[0].length : 1)
    for (let i = from + stride; i >= 0 && i < flat.length; i += stride) {
      const key = dayKey(flat[i])
      if (!(key in days)) continue
      onSelect(key)
      grid.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${key}"]`)
        ?.focus()
      return
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex min-h-11 items-center justify-between">
        <h2 aria-live="polite" className="text-[1.1875rem] font-semibold">
          {label ? (
            <>
              {label.months}
              {label.year ? (
                <span className="font-medium text-muted-foreground">
                  {" "}
                  {label.year}
                </span>
              ) : null}
            </>
          ) : (
            "\u00a0"
          )}
        </h2>
        <div className="-mr-2.5 flex">
          <button
            type="button"
            aria-label={copy.previousWeeks}
            disabled={!onPrevious}
            onClick={onPrevious}
            className={navButtonClassName}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-5" />
          </button>
          <button
            type="button"
            aria-label={copy.nextWeeks}
            disabled={!onNext}
            onClick={onNext}
            className={navButtonClassName}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-5" />
          </button>
        </div>
      </div>

      {flat.length === 0 ? (
        // As tall as the weekdays and the weeks it stands for.
        <div
          aria-hidden="true"
          className="mt-[2.125rem] grid grid-cols-5 gap-1.5"
        >
          {Array.from({ length: 20 }, (_, index) => (
            <span
              key={index}
              className={cn(
                tileClassName,
                "bg-snow/8",
                !failed && "motion-safe:animate-pulse",
                index >= 15 && "max-md:hidden"
              )}
            />
          ))}
        </div>
      ) : (
        <div
          ref={grid}
          role="grid"
          aria-label={label?.months}
          onKeyDown={onKeyDown}
          className="mt-2 grid gap-1.5"
        >
          <div role="row" className={cn("grid gap-1.5", columns)}>
            {shown[0].map((date) => (
              <span
                key={date.getDay()}
                role="columnheader"
                aria-label={weekdayLong.format(date)}
                className="text-center text-[0.8125rem] leading-5 font-medium text-muted-foreground"
              >
                {upperFirst(weekday.format(date).replace(".", ""))}
              </span>
            ))}
          </div>
          {shown.map((week, row) => (
            <div
              key={dayKey(week[0])}
              role="row"
              className={cn("grid gap-1.5", columns)}
            >
              {week.map((date, column) => {
                const key = dayKey(date)
                const open = key in days
                const chosen = key === selected
                const before = flat[row * week.length + column - 1]
                const newMonth =
                  row + column === 0 || before.getMonth() !== date.getMonth()
                if (!open && pendingMonths.has(monthId(date))) {
                  return (
                    <span key={key} role="gridcell">
                      <span
                        className={cn(
                          tileClassName,
                          "bg-snow/8 motion-safe:animate-pulse"
                        )}
                      />
                    </span>
                  )
                }
                return (
                  <span key={key} role="gridcell" aria-selected={chosen}>
                    <button
                      type="button"
                      data-day={key}
                      disabled={!open}
                      tabIndex={chosen ? 0 : -1}
                      aria-label={longDate(date, locale)}
                      onClick={() => onSelect(key)}
                      className={cn(
                        tileClassName,
                        "press transition-[background-color,color,transform] duration-180",
                        // Chosen is the cover's white, like its button.
                        chosen && "bg-snow font-semibold text-night",
                        open &&
                          !chosen &&
                          "bg-snow/10 font-semibold hover:bg-snow/20",
                        !open && "text-muted-foreground/80"
                      )}
                    >
                      {newMonth ? (
                        <span
                          className={`absolute inset-x-0 top-1.5 text-[0.6875rem] leading-none font-medium ${chosen ? "" : "text-muted-foreground"}`}
                        >
                          {monthShort.format(date).replace(".", "")}
                        </span>
                      ) : null}
                      {date.getDate()}
                    </button>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export { BookingDays }
