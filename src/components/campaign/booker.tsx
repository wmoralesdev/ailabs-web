import { useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode, RefObject } from "react"

import { BookingWords, coverStep } from "@/components/campaign/booking-cover"
import { BookingDays } from "@/components/campaign/booking-days"
import { BookingForm } from "@/components/campaign/booking-form"
import { BookingPoster } from "@/components/campaign/booking-poster"
import type { BookerContent, Locale } from "@/content"
import type { BookingTopic } from "@/content/booking"
import { fullTime, longDate, shortTime, zoneLabel } from "@/lib/booking-format"
import {
  addDays,
  firstOfMonth,
  groupByDayPart,
  mondayOf,
  monthFromId,
  monthId,
  weeksFrom,
} from "@/lib/booking-weeks"
import { dateFromKey, dayKey, fetchSlots } from "@/lib/cal-booking"
import type { BookingResult, SlotsByDay } from "@/lib/cal-booking"
import { cn } from "@/lib/utils"

/** How many months past this one the calendar lets the visitor browse. */
const MONTHS_AHEAD = 3

/** Weeks on screen: four beside the times, three over them on a phone. */
const WEEKS = { wide: 4, narrow: 3 }

/** From `md` the times stand beside the days. */
const SIDE_BY_SIDE = "(min-width: 48rem)"

type MonthState = { status: "ready"; days: SlotsByDay } | { status: "error" }

type Step = "pick" | "form" | "done"

type BookerProps = {
  /** `<username>/<event-slug>` on cal.com. */
  calLink: string
  /** Preselects the topic question when a service page sent one. */
  topic?: BookingTopic
  locale: Locale
  copy: BookerContent
  /** Accessible name of the booker region. */
  title: string
  /** The page's H1 and lead, over the calendar. */
  headline: string
  lead: string
  /** Another way to reach us, under the times. */
  aside?: ReactNode
}

/** Whether a media query matches; false on the server and before mount. */
function useMedia(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return
    const media = window.matchMedia(query)
    const sync = () => setMatches(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [query])

  return matches
}

/**
 * The months the visitor has asked for, each with its own answer. A month is
 * asked for once; `refresh` asks again for the ones on screen and keeps the
 * times already shown until the new ones arrive.
 */
function useSlots(
  calLink: string,
  timeZone: string | undefined,
  needed: ReadonlyArray<string>
) {
  const [months, setMonths] = useState<Partial<Record<string, MonthState>>>({})
  const [round, setRound] = useState(0)
  const asked = useRef<Record<string, number>>({})
  const list = needed.join(" ")

  useEffect(() => {
    if (!timeZone || !list) return
    for (const id of list.split(" ")) {
      if (asked.current[id] === round) continue
      asked.current[id] = round
      const show = (next: (current?: MonthState) => MonthState) => {
        // An answer to an older round is dropped.
        if (asked.current[id] !== round) return
        setMonths((all) => ({ ...all, [id]: next(all[id]) }))
      }
      fetchSlots(calLink, monthFromId(id), timeZone).then(
        (days) => show(() => ({ status: "ready", days })),
        // A failed refresh keeps the times already shown.
        () =>
          show((current) =>
            current?.status === "ready" ? current : { status: "error" }
          )
      )
    }
  }, [calLink, timeZone, list, round])

  const refresh = (gone?: string) => {
    setMonths((all) =>
      Object.fromEntries(
        Object.entries(all).flatMap(([id, state]) =>
          state?.status === "ready"
            ? [[id, { ...state, days: withoutSlot(state.days, gone) }]]
            : []
        )
      )
    )
    setRound((count) => count + 1)
  }

  return { months, refresh }
}

/** The same days without one start time, nor a day it leaves empty. */
function withoutSlot(days: SlotsByDay, gone?: string): SlotsByDay {
  if (!gone) return days
  return Object.fromEntries(
    Object.entries(days)
      .map(([key, starts]) => [key, starts.filter((s) => s !== gone)] as const)
      .filter(([, starts]) => starts.length > 0)
  )
}

/**
 * The diagnostic's booker, which is the whole of `/agendar`, inside the
 * cover's dark panel (`BookingCover`). From `lg` it is one screen: at the left
 * the page's title on the panel over a sheet of glass with a few weeks of days
 * and the times of the chosen one; at the right a lilac poster as tall as the
 * panel with that day printed as live halftone. Picking a time swaps the left
 * side for the short form and then the confirmation, while the poster stays
 * as the summary. Below `lg` the poster is a band between the title and the
 * days.
 * cal.com stays the calendar of record: the slots come from its public API and
 * the booking goes back to it, which sends the invitation. Nothing is stored
 * here.
 */
function Booker({
  calLink,
  topic,
  locale,
  copy,
  title,
  headline,
  lead,
  aside,
}: BookerProps) {
  /** Past the first step the cover's entrance is done: no replay on return. */
  const [entered, setEntered] = useState(false)
  const rows = useMedia(SIDE_BY_SIDE) ? WEEKS.wide : WEEKS.narrow
  // The time zone and today's date exist only in the browser.
  const [here, setHere] = useState<{ today: Date; timeZone: string }>()
  /** The Monday the calendar opens on, and the weeks browsed past it. */
  const [opening, setOpening] = useState<Date>()
  const [offset, setOffset] = useState(0)
  const [picked, setPicked] = useState<string>()
  const [slot, setSlot] = useState<string>()
  const [preview, setPreview] = useState<string>()
  const [step, setStep] = useState<Step>("pick")
  const [notice, setNotice] = useState("")
  const [confirmation, setConfirmation] = useState<
    (BookingResult & { email: string }) | undefined
  >()
  /** Where focus goes once a step change has rendered. */
  const focusNext = useRef<"times" | "done" | null>(null)
  const timesHeading = useRef<HTMLHeadingElement>(null)
  const doneHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    setHere({
      today: new Date(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    })
  }, [])

  const weeks = useMemo(
    () => (opening ? weeksFrom(addDays(opening, offset * 7), rows) : []),
    [opening, offset, rows]
  )

  // Until the first day with times is known, this month and the next one.
  const thisMonth = here ? firstOfMonth(here.today) : undefined
  const lastMonth = thisMonth
    ? new Date(thisMonth.getFullYear(), thisMonth.getMonth() + MONTHS_AHEAD, 1)
    : undefined
  const needed = useMemo(() => {
    if (!here) return []
    const first = firstOfMonth(here.today)
    const next = new Date(first.getFullYear(), first.getMonth() + 1, 1)
    const last = new Date(
      first.getFullYear(),
      first.getMonth() + MONTHS_AHEAD,
      1
    )
    const shown = weeks
      .flat()
      .map(firstOfMonth)
      .filter((month) => month >= first && month <= last)
    return [...new Set((shown.length > 0 ? shown : [first, next]).map(monthId))]
  }, [here, weeks])

  const { months, refresh } = useSlots(calLink, here?.timeZone, needed)

  const days = useMemo<SlotsByDay>(
    () =>
      Object.assign(
        {},
        ...Object.values(months).map((month) =>
          month?.status === "ready" ? month.days : {}
        )
      ),
    [months]
  )
  const failed = needed.some((id) => months[id]?.status === "error")
  const pendingMonths = new Set(needed.filter((id) => !months[id]))

  // The calendar opens on the first week with times, as soon as no earlier
  // month can still bring one; with none at all, on this week.
  useEffect(() => {
    if (opening || !here) return
    for (const id of needed) {
      const month = months[id]
      if (month?.status !== "ready") return
      const first = Object.keys(month.days).sort()[0]
      if (first) {
        setOpening(mondayOf(dateFromKey(first)))
        return
      }
    }
    setOpening(mondayOf(here.today))
  }, [opening, here, needed, months])

  useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    ;(target === "times" ? timesHeading : doneHeading).current?.focus()
  }, [step])

  const openDays = weeks
    .flat()
    .map(dayKey)
    .filter((key) => key in days)
  const activeDay =
    picked && openDays.includes(picked) ? picked : openDays.at(0)

  const lastDay = weeks.at(-1)?.at(-1)
  const canGoBack = offset > 0
  const canGoOn =
    lastDay !== undefined &&
    lastMonth !== undefined &&
    firstOfMonth(addDays(lastDay, 1)) <= lastMonth

  const goTo = (next: Step) => {
    setEntered(true)
    setStep(next)
    setPreview(undefined)
    if (next !== "pick") window.scrollTo({ top: 0, behavior: "instant" })
  }

  const onRejected = () => {
    const gone = slot
    setSlot(undefined)
    focusNext.current = "times"
    goTo("pick")
    setNotice(copy.rejected)
    refresh(gone)
  }

  // What the poster says: the booking, the time being filled in, or the day
  // on screen with the time under the pointer.
  const start = step === "done" ? confirmation?.start : slot
  const date =
    step !== "pick" && start
      ? new Date(start)
      : activeDay
        ? dateFromKey(activeDay)
        : undefined
  const shownTime = step === "pick" ? preview : start

  return (
    <section
      aria-label={title}
      className="booking-body dark relative grid w-full flex-1 content-start gap-6 text-foreground md:gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,38%)] lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:content-stretch lg:gap-x-[clamp(2.5rem,4.6vw,5rem)] lg:gap-y-0"
    >
      <BookingWords
        headline={headline}
        lead={lead}
        hidden={step !== "pick"}
        className="lg:col-start-1 lg:row-start-2 lg:mb-[clamp(1rem,3.2vh,2.5rem)] lg:max-w-[58rem]"
      />

      <BookingPoster
        locale={locale}
        copy={copy}
        date={date}
        time={shownTime ? fullTime(shownTime, locale) : undefined}
        summary={
          step !== "pick" && start
            ? `${longDate(new Date(start), locale)}, ${fullTime(start, locale)}`
            : undefined
        }
        step={step}
      />

      {step === "pick" ? (
        <div
          className={cn(
            "booking-glass grid gap-4 md:grid-cols-2 md:gap-8 lg:col-start-1 lg:row-start-3 lg:max-w-[58rem] lg:grid-cols-[minmax(0,1.28fr)_minmax(12.5rem,1fr)] lg:gap-[clamp(1.5rem,2.6vw,2.75rem)] xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]",
            entered
              ? "motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
              : "page-cover-in"
          )}
          style={
            entered ? undefined : coverStep(headline.split(" ").length + 2)
          }
        >
          {notice ? (
            <p
              role="alert"
              className="text-small font-semibold text-destructive md:col-span-2 lg:-mb-4"
            >
              {notice}
            </p>
          ) : null}
          <BookingDays
            locale={locale}
            copy={copy}
            weeks={weeks}
            days={days}
            pendingMonths={pendingMonths}
            failed={failed}
            selected={activeDay}
            onSelect={setPicked}
            onPrevious={
              canGoBack
                ? () => setOffset((weeksPast) => Math.max(0, weeksPast - rows))
                : undefined
            }
            onNext={
              canGoOn
                ? () => setOffset((weeksPast) => weeksPast + rows)
                : undefined
            }
          />
          <TimesPanel
            locale={locale}
            copy={copy}
            heading={
              activeDay
                ? longDate(dateFromKey(activeDay), locale)
                : copy.timesTitle
            }
            headingRef={timesHeading}
            starts={activeDay ? days[activeDay] : []}
            status={
              failed
                ? "error"
                : pendingMonths.size > 0 || !opening
                  ? "loading"
                  : "ready"
            }
            zone={here ? zoneLabel(here.timeZone, locale) : ""}
            onPreview={setPreview}
            onRetry={() => refresh()}
            onPick={(next) => {
              setNotice("")
              setSlot(next)
              goTo("form")
            }}
            aside={aside}
          />
        </div>
      ) : (
        <div className="py-1 motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 lg:col-start-1 lg:row-span-full lg:row-start-1 lg:max-w-[46rem] lg:self-center lg:py-4">
          {step === "form" && slot && here ? (
            <BookingForm
              calLink={calLink}
              copy={copy}
              locale={locale}
              slot={slot}
              timeZone={here.timeZone}
              topic={topic}
              onBack={() => {
                setSlot(undefined)
                focusNext.current = "times"
                goTo("pick")
              }}
              onBooked={(result, email) => {
                setConfirmation({ ...result, email })
                focusNext.current = "done"
                goTo("done")
              }}
              onRejected={onRejected}
            />
          ) : null}

          {step === "done" && confirmation ? (
            <div className="flex flex-col items-start gap-4 text-[clamp(1.0625rem,1rem+0.35vw,1.3125rem)]">
              <h2
                ref={doneHeading}
                tabIndex={-1}
                className="display text-[clamp(2.25rem,1.5rem+3.4vw,4.25rem)] text-snow outline-none"
              >
                {copy.confirmedTitle}
              </h2>
              <p className="max-w-prose text-snow/80">
                {copy.confirmedBody}{" "}
                <strong className="font-semibold break-words text-foreground">
                  {confirmation.email}
                </strong>
                .
              </p>
              <a
                href={`https://cal.com/booking/${confirmation.uid}`}
                className="text-action"
              >
                {copy.manage}
              </a>
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}

type TimesPanelProps = {
  locale: Locale
  copy: BookerContent
  heading: string
  headingRef: RefObject<HTMLHeadingElement | null>
  /** Start times of the chosen day. */
  starts: ReadonlyArray<string>
  status: "loading" | "ready" | "error"
  zone: string
  /** The time under the pointer or the focus, which the poster shows. */
  onPreview: (start?: string) => void
  onRetry: () => void
  onPick: (start: string) => void
  aside?: ReactNode
}

const timesGridClassName =
  "grid grid-cols-4 gap-1.5 md:grid-cols-2 lg:grid-cols-3 lg:gap-2 xl:grid-cols-4"
const timeClassName =
  "h-11.5 rounded-full lg:h-11 lg:[@media(max-height:50rem)]:h-10"

function TimesPanel({
  locale,
  copy,
  heading,
  headingRef,
  starts,
  status,
  zone,
  onPreview,
  onRetry,
  onPick,
  aside,
}: TimesPanelProps) {
  return (
    <div className="min-w-0">
      <div className="flex min-h-11 items-center">
        <h2
          ref={headingRef}
          tabIndex={-1}
          aria-live="polite"
          className="text-[1.1875rem] font-semibold outline-none"
        >
          {heading}
        </h2>
      </div>

      {groupByDayPart(starts).map((group, index) => (
        <div
          key={group.part}
          role="group"
          aria-label={`${heading}, ${copy.dayParts[group.part]}`}
          className={
            index === 0 ? "mt-2" : "mt-5 lg:[@media(max-height:50rem)]:mt-3"
          }
        >
          <p
            aria-hidden="true"
            className="mb-2 text-[0.8125rem] leading-5 font-medium text-muted-foreground"
          >
            {copy.dayParts[group.part]}
          </p>
          <div className={timesGridClassName}>
            {group.starts.map((start) => (
              <button
                key={start}
                type="button"
                aria-label={fullTime(start, locale)}
                onClick={() => onPick(start)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") onPreview(start)
                }}
                onPointerLeave={() => onPreview(undefined)}
                onFocus={() => onPreview(start)}
                onBlur={() => onPreview(undefined)}
                className={cn(
                  timeClassName,
                  "press border border-snow/28 bg-snow/5 text-base font-medium tabular-nums transition-[background-color,border-color,color,transform] hover:border-snow hover:bg-snow hover:text-night"
                )}
              >
                {shortTime(start)}
              </button>
            ))}
          </div>
        </div>
      ))}

      {starts.length === 0 && status === "loading" ? (
        <div role="status" className="mt-9">
          <span className="sr-only">{copy.loading}</span>
          <div aria-hidden="true" className={timesGridClassName}>
            {Array.from({ length: 8 }, (_, index) => (
              <span
                key={index}
                className={cn(
                  timeClassName,
                  "bg-snow/8 motion-safe:animate-pulse"
                )}
              />
            ))}
          </div>
        </div>
      ) : null}

      {starts.length === 0 && status === "ready" ? (
        <p role="status" className="mt-2 text-small text-muted-foreground">
          {copy.noTimes}
        </p>
      ) : null}

      {status === "error" ? (
        <div role="status" className="mt-3 flex flex-col items-start">
          <p className="text-small text-muted-foreground">{copy.loadError}</p>
          <button type="button" onClick={onRetry} className="text-action">
            {copy.retry}
          </button>
        </div>
      ) : null}

      {starts.length > 0 && zone ? (
        <p className="mt-4.5 text-[0.8125rem] text-muted-foreground lg:[@media(max-height:50rem)]:mt-3">
          {copy.timeZoneLabel} {zone}
        </p>
      ) : null}
      {aside ? <div className="mt-3">{aside}</div> : null}
    </div>
  )
}

export { Booker }
export type { BookerProps }
