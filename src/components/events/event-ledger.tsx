import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import { EventPrint } from "@/components/events/event-print"
import type { EventPhoto } from "@/components/events/event-story"
import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { HalftoneLens } from "@/components/halftone/halftone-lens"
import { Reveal } from "@/components/halftone/reveal"
import {
  homeHeadingClassName,
  homeShellClassName,
  posterClassName,
} from "@/components/home/home-styles"
import type { EventPageContent } from "@/content"
import type {
  EventLedgerView,
  EventPrint as Print,
} from "@/content/event-pages"
import { cn } from "@/lib/utils"

type Ledger = NonNullable<EventPageContent["ledger"]>

type EventLedgerProps = {
  ledger: Ledger
  view: EventLedgerView
  photos: ReadonlyArray<EventPhoto>
  newTabLabel: string
}

/** The inks of a light print on a dark field. */
const lightInkClassName =
  "[--ht-ink:var(--brand-white)] [--ht-lit:var(--brand-purple-soft)] [--ht-mid:var(--color-print)]"

const tones = {
  lilac: posterClassName,
  surface:
    "bg-surface [--ht-ink:var(--purple-ink)] [--ht-lit:var(--brand-purple-soft)] [--ht-mid:var(--purple-ink)]",
  // The dark theme lightens the purple, and small text needs the deep one.
  purple: cn("bg-purple text-on-purple dark:bg-purple-deep", lightInkClassName),
  night: cn(
    "bg-night text-snow dark:ring-1 dark:ring-snow/10 dark:ring-inset",
    lightInkClassName
  ),
}

/** Four fields, so no two neighbours match in one, two or three columns. */
const talkTones = [tones.lilac, tones.purple, tones.night, tones.surface]

function Talks({
  rows,
  prints,
}: {
  rows: Ledger["rows"]
  prints: ReadonlyArray<Print>
}) {
  return (
    <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
      {rows.map((row, index) => (
        <li
          key={row.label}
          data-reveal
          data-halftone-surface
          className={cn(
            talkTones[index % talkTones.length],
            "flex flex-col rounded-3xl p-6 sm:min-h-[27rem] sm:p-7 lg:rounded-3xl"
          )}
        >
          <EventPrint print={prints[index]} className="h-28 sm:h-44" />
          <h3 className="display mt-auto pt-6 text-[clamp(1.5rem,1.2rem+0.8vw,1.875rem)] sm:pt-8">
            {row.label}
          </h3>
          {row.detail ? (
            <p className="mt-3 text-body leading-snug text-balance">
              {row.detail}
            </p>
          ) : null}
          <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 text-body leading-snug sm:mt-6">
            <span className="font-semibold">{row.by}</span>
            <span>{row.value}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}

/** The three steps, the first place in the middle as on a real podium. */
const podiumSteps = [
  { tone: tones.purple, className: "sm:order-2 min-h-80 sm:min-h-[30rem]" },
  { tone: tones.lilac, className: "sm:order-1 min-h-72 sm:min-h-[24rem]" },
  { tone: tones.lilac, className: "sm:order-3 min-h-64 sm:min-h-[19rem]" },
]

function Podium({
  rows,
  links,
  newTabLabel,
}: {
  rows: Ledger["rows"]
  links: ReadonlyArray<string>
  newTabLabel: string
}) {
  return (
    <ol className="grid items-end gap-4 sm:grid-cols-3">
      {rows.map((row, index) => (
        <li
          key={row.label}
          data-reveal
          className={cn("flex", podiumSteps[index].className)}
        >
          <a
            href={links[index]}
            target="_blank"
            rel="noopener noreferrer"
            data-halftone-surface
            className={cn(
              podiumSteps[index].tone,
              "group relative flex flex-1 flex-col rounded-3xl p-6 lg:rounded-3xl"
            )}
          >
            <HalftoneFigure
              text={String(index + 1)}
              fill
              className="min-h-24 flex-1"
            />
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              strokeWidth={2}
              className="absolute top-6 right-6 size-6 transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
            <span className="mt-6 block text-body">{row.value}</span>
            <span className="display mt-2 block text-[clamp(1.5rem,1.2rem+0.8vw,1.875rem)]">
              {row.label}
            </span>
            {row.detail ? (
              <span className="mt-2 block text-body leading-snug text-balance">
                {row.detail}
              </span>
            ) : null}
            <span className="sr-only">{newTabLabel}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

function Editions({
  rows,
  photos,
  links,
  newTabLabel,
}: {
  rows: Ledger["rows"]
  photos: ReadonlyArray<EventPhoto>
  links: ReadonlyArray<string>
  newTabLabel: string
}) {
  return (
    <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-16 lg:grid-cols-4 lg:grid-rows-2">
      {rows.map((row, index) => {
        const photo = photos[index]
        return (
          <li
            key={row.label}
            data-reveal
            className={cn(
              "flex flex-col",
              index === 0 && "col-span-2 lg:row-span-2"
            )}
          >
            <a
              href={links[index]}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-1 flex-col"
            >
              <HalftoneLens
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                focus={photo.focus}
                sizes={
                  index === 0
                    ? "(min-width: 1024px) 50vw, 100vw"
                    : "(min-width: 1024px) 25vw, 50vw"
                }
                className={cn(
                  "cursor-pointer rounded-2xl",
                  index === 0
                    ? "aspect-[4/3] lg:aspect-auto lg:min-h-0 lg:flex-1"
                    : "aspect-[4/3]"
                )}
              />
              <span className="mt-4 flex items-start justify-between gap-3">
                <span
                  className={cn(
                    "display block group-hover:text-purple-ink",
                    index === 0
                      ? "text-[clamp(1.5rem,1.2rem+0.8vw,1.875rem)]"
                      : "text-[clamp(1.125rem,1rem+0.4vw,1.375rem)]"
                  )}
                >
                  {row.label}
                </span>
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  strokeWidth={2}
                  className="size-5 shrink-0 text-purple-ink transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
              <span className="mt-1.5 block text-body leading-snug text-muted-foreground">
                {row.detail}, {row.value}
              </span>
              <span className="sr-only">{newTabLabel}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * What there is to show of the event, each thing in its own form: the talks as
 * a wall of posters, the finalists as a podium, the editions of a series with
 * a photo of each one.
 */
function EventLedger({ ledger, view, photos, newTabLabel }: EventLedgerProps) {
  const heading = (
    <>
      <h2 id="event-ledger" className={homeHeadingClassName}>
        {ledger.title}
      </h2>
      {ledger.note ? (
        <p className="mt-5 max-w-[40ch] text-body text-muted-foreground">
          {ledger.note}
        </p>
      ) : null}
    </>
  )

  return (
    <Reveal as="section" aria-labelledby="event-ledger">
      {view.kind === "podium" ? (
        <div
          className={cn(
            homeShellClassName,
            "grid gap-10 lg:grid-cols-12 lg:gap-8"
          )}
        >
          <div data-reveal className="lg:col-span-4">
            {heading}
          </div>
          <div className="lg:col-span-8">
            <Podium
              rows={ledger.rows}
              links={view.links}
              newTabLabel={newTabLabel}
            />
          </div>
        </div>
      ) : (
        <div className={homeShellClassName}>
          <div data-reveal>{heading}</div>
          {view.kind === "talks" ? (
            <Talks rows={ledger.rows} prints={view.prints} />
          ) : (
            <Editions
              rows={ledger.rows}
              photos={view.photos.map((index) => photos[index])}
              links={view.links}
              newTabLabel={newTabLabel}
            />
          )}
        </div>
      )}
    </Reveal>
  )
}

export { EventLedger }
