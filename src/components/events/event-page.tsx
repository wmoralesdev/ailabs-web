import { Fragment, useRef } from "react"
import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import { EventAnswers } from "@/components/events/event-answers"
import { EventLedger } from "@/components/events/event-ledger"
import { EventMore } from "@/components/events/event-more"
import type { EventMoreItem } from "@/components/events/event-more"
import { EventStory } from "@/components/events/event-story"
import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { HalftoneLens } from "@/components/halftone/halftone-lens"
import { HomeBooking } from "@/components/home/home-booking"
import {
  homeShellClassName,
  posterClassName,
} from "@/components/home/home-styles"
import { Eyebrow } from "@/components/ui/eyebrow"
import type { EventPageContent, EventPagesContent } from "@/content"
import { EVENT_PAGE_FACTS } from "@/content/event-pages"
import { lumaEvents } from "@/content/luma-events"
import type { EventPageId } from "@/lib/event-pages"
import { useHomeEntrance } from "@/lib/home-motion"
import { useLocaleContext } from "@/lib/locale-context"
import { localizedPath } from "@/lib/locale-path"
import { cn } from "@/lib/utils"

/** The words over and under the figure, as on the booking poster. */
const posterWordClassName =
  "display text-[clamp(2.25rem,1.4rem+3.4vw,4.5rem)] lg:tracking-[-0.035em]"

type EventPageProps = {
  id: EventPageId
  page: EventPageContent
  /** What every event page says the same way. */
  labels: Omit<EventPagesContent, "pages">
  more: ReadonlyArray<EventMoreItem>
}

/**
 * A finished event: the opening prints its figure as a poster, with the
 * owner's photo over it once there is one; then how it went, with its photos,
 * the talks or what came out of it, what people answered, other events and the
 * booking call.
 */
function EventPage({ id, page, labels, more }: EventPageProps) {
  const { locale, content } = useLocaleContext()
  const facts = EVENT_PAGE_FACTS[id]
  const photos = facts.photos.map((photo, index) => ({
    ...photo,
    alt: page.photos?.[index] ?? "",
  }))
  const cover = photos.at(0)
  const shown = new Set<unknown>([
    0,
    ...facts.story,
    ...(facts.ledger?.kind === "editions" ? facts.ledger.photos : []),
  ])
  const listing =
    facts.luma.length === 1
      ? lumaEvents.find((event) => event.id === facts.luma[0])
      : undefined
  const closing = page.closing ?? labels.closing
  const to = (path: string) => localizedPath(locale, path) as never
  const opening = useRef<HTMLDivElement>(null)
  useHomeEntrance(opening, "hero", `${locale}-${id}`)

  const details = [
    [labels.whenLabel, page.when],
    [labels.whereLabel, page.where],
    [labels.whoLabel, page.who],
    [labels.partnersLabel, page.partners],
  ]

  return (
    <article className="bg-background">
      <div
        ref={opening}
        className={cn(
          homeShellClassName,
          "hero-screen grid gap-8 pt-10 pb-5 lg:grid-cols-12 lg:pt-1"
        )}
      >
        <header className="flex flex-col items-start justify-center gap-6 lg:col-span-7 lg:py-10 lg:pr-6">
          <Eyebrow data-home-entrance>
            <Link to={to("/events")} className="link-underline">
              {content.events.label}
            </Link>
          </Eyebrow>
          <h1 className="display max-w-[17ch] text-[clamp(2.375rem,1.4rem+3.2vw,4.375rem)] text-balance">
            {page.headline.split(" ").map((word, index) => (
              <Fragment key={`${index}-${word}`}>
                {index > 0 ? " " : null}
                <span data-home-word className="inline-block">
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>
          <p
            data-home-entrance
            className="max-w-[46ch] text-lead leading-snug text-pretty text-muted-foreground"
          >
            {page.lead}
          </p>
          <dl data-home-entrance className="mt-2 w-full max-w-[42rem]">
            {details.map(([label, value]) =>
              value ? (
                <div
                  key={label}
                  className="grid gap-x-6 border-t border-foreground/15 py-3 text-body leading-snug sm:grid-cols-[7rem_1fr]"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-balance">{value}</dd>
                </div>
              ) : null
            )}
          </dl>
          {listing ? (
            <a
              data-home-entrance
              href={listing.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-action -mt-2"
            >
              {labels.lumaCta}
              <span className="sr-only"> {content.events.newTabLabel}</span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={2}
                className="size-4"
              />
            </a>
          ) : null}
        </header>

        <div data-home-entrance className="flex flex-col gap-4 lg:col-span-5">
          {cover ? (
            <HalftoneLens
              src={cover.src}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              focus={cover.focus}
              sizes="(min-width: 1024px) 42vw, 100vw"
              priority
              className="rounded-3xl max-lg:aspect-[4/3] lg:min-h-0 lg:flex-1 lg:rounded-4xl"
            />
          ) : null}
          <div
            data-halftone-surface
            className={cn(
              posterClassName,
              "flex gap-5 p-5 sm:p-8 lg:p-[clamp(1.5rem,2.4vw,2.5rem)]",
              cover ? "items-end" : "flex-col lg:flex-1"
            )}
          >
            {cover ? null : (
              <p
                aria-hidden="true"
                className={cn(posterWordClassName, "max-lg:hidden")}
              >
                {page.stamp}
              </p>
            )}
            <HalftoneFigure
              text={facts.figure}
              className={
                cover
                  ? "h-24 w-1/2 lg:h-32"
                  : "max-lg:aspect-[5/2] lg:min-h-64 lg:flex-1"
              }
            />
            <p className="flex-1 lg:flex-none">
              <span className="sr-only">{facts.figure} </span>
              <span
                className={cn(
                  "block",
                  cover
                    ? "display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)]"
                    : posterWordClassName
                )}
              >
                {page.unit}
              </span>
              <span className="mt-2 block text-body leading-snug">
                {page.unitNote}
              </span>
            </p>
          </div>
        </div>
      </div>

      <EventStory
        page={page}
        art={facts.story}
        photos={photos}
        rest={photos.filter((_, index) => !shown.has(index))}
      />

      <div className="section-y flex flex-col gap-(--space-section-y)">
        {page.ledger && facts.ledger ? (
          <EventLedger
            ledger={page.ledger}
            view={facts.ledger}
            photos={photos}
            newTabLabel={content.events.newTabLabel}
          />
        ) : null}

        {page.answers && facts.shares ? (
          <EventAnswers answers={page.answers} shares={facts.shares} />
        ) : null}

        <EventMore
          locale={locale}
          title={labels.moreTitle}
          allLabel={labels.allLabel}
          items={more}
        />
      </div>

      <HomeBooking
        booking={{
          ...content.home.booking,
          title: closing.title,
          body: closing.body,
          cta: labels.closingCta,
        }}
        locale={locale}
        topic={facts.topic}
      />
    </article>
  )
}

export { EventPage }
export type { EventPageProps }
