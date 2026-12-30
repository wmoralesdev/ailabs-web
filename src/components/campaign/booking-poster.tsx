import { useEffect, useState } from "react"
import type { CSSProperties } from "react"

import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { posterClassName } from "@/components/home/home-styles"
import type { BookerContent, Locale } from "@/content"
import { upperFirst } from "@/lib/booking-format"
import { cn } from "@/lib/utils"

/** How long the tick stays before the poster goes back to the date. */
const CHECK_MS = 1500

type BookingPosterProps = {
  locale: Locale
  copy: BookerContent
  /** The day on screen; without one the poster prints the Ai Labs mark. */
  date?: Date
  /** The chosen time, or the one under the pointer. */
  time?: string
  /** The whole date and time, read aloud once the calendar is gone. */
  summary?: string
  step: "pick" | "form" | "done"
}

/**
 * The appointment as a poster: the day of the month printed as live halftone
 * between its weekday and its month. It follows every choice, stays as the
 * summary beside the form and prints a tick when the booking is made. Below
 * `lg` it is a band, smaller over the form. On the cover's dark panel it is
 * the one bright thing, the same lilac in both themes (`booker.css`).
 */
function BookingPoster({
  locale,
  copy,
  date,
  time,
  summary,
  step,
}: BookingPosterProps) {
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (step !== "done") return
    setChecked(true)
    const timer = setTimeout(() => setChecked(false), CHECK_MS)
    return () => clearTimeout(timer)
  }, [step])

  const name = (options: Intl.DateTimeFormatOptions) =>
    date ? new Intl.DateTimeFormat(locale, options).format(date) : "\u00a0"
  const wordClassName = cn(
    "display text-[clamp(1.25rem,6.6vw,2.75rem)] leading-[1.05] lg:text-[clamp(2.5rem,4.4vw,5rem)] lg:tracking-[-0.035em]",
    step === "form" && "max-lg:text-[1.375rem]"
  )

  return (
    <div
      style={{ "--i": 3 } as CSSProperties}
      data-halftone-surface
      className={cn(
        posterClassName,
        "booking-poster page-cover-in relative grid grid-rows-[auto_auto_1fr] gap-x-4 gap-y-0.5 px-5 py-4",
        // Sticky and as tall as the panel from `lg`: `booker.css`.
        "lg:col-start-2 lg:row-span-full lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:self-start lg:p-[clamp(1.5rem,2.4vw,2.5rem)]",
        step === "pick" && "min-h-35 grid-cols-[minmax(0,1fr)_50%] md:min-h-56",
        step === "form" &&
          "min-h-29 grid-cols-[minmax(0,1fr)_38%] max-lg:order-first",
        step === "done" &&
          "min-h-60 grid-cols-[minmax(0,1fr)_50%] max-lg:order-first"
      )}
    >
      {summary ? <p className="sr-only">{summary}</p> : null}
      <p aria-hidden="true" className={wordClassName}>
        {upperFirst(name({ weekday: "long" }))}
      </p>
      <HalftoneFigure
        text={date ? String(date.getDate()) : undefined}
        check={checked}
        className="col-start-2 row-span-full row-start-1 text-right lg:min-h-0 lg:flex-1 lg:text-left"
      />
      <p aria-hidden="true" className={wordClassName}>
        {name({ month: "long" })}
      </p>
      <p
        aria-hidden={summary ? "true" : undefined}
        className="self-end text-small leading-snug lg:flex lg:min-h-8 lg:items-baseline lg:justify-between lg:gap-4 lg:self-stretch lg:text-base"
      >
        {time ? (
          <>
            <strong className="block text-lg font-semibold whitespace-nowrap lg:text-[1.375rem]">
              {time}
            </strong>
            <span>
              {copy.durationLabel}, {copy.locationLabel}
            </span>
          </>
        ) : (
          <>
            <span className="block">{copy.durationLabel}</span>
            <span className="block">{copy.locationLabel}</span>
          </>
        )}
      </p>
    </div>
  )
}

export { BookingPoster }
