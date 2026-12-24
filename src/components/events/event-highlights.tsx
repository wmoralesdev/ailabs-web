import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { EventCover } from "@/components/events/event-cover"
import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { Reveal } from "@/components/halftone/reveal"
import {
  homeHeadingClassName,
  homeShellClassName,
  posterClassName,
} from "@/components/home/home-styles"
import type { EventPageContent, Locale } from "@/content"
import { EVENT_PAGE_FACTS } from "@/content/event-pages"
import { EVENT_PAGE_PATHS } from "@/lib/event-pages"
import type { EventPageId } from "@/lib/event-pages"
import { localizedPath } from "@/lib/locale-path"
import { cn } from "@/lib/utils"

type EventHighlight = { id: EventPageId } & Pick<
  EventPageContent,
  "name" | "line" | "unit"
>

type EventHighlightsProps = {
  locale: Locale
  title: string
  items: ReadonlyArray<EventHighlight>
}

/** An event without photos stands as a print, which never has to load. */
function hasPhoto(id: EventPageId) {
  return EVENT_PAGE_FACTS[id].photos.length > 0
}

/**
 * The finished events that have a page. Below `lg` each row carries its photo.
 * From `lg` the photo and the figure of the row under the pointer or the
 * keyboard focus stand beside the list, as they open its page.
 */
function EventHighlights({ locale, title, items }: EventHighlightsProps) {
  // The rows seen so far, the current one last, and the photos already here.
  // Beside the list goes the last row seen whose photo is here, so none shows
  // half painted.
  const [seen, setSeen] = useState<ReadonlyArray<number>>([0])
  const [loaded, setLoaded] = useState<ReadonlyArray<number>>([0])
  const current = seen[seen.length - 1]
  const shown = seen
    .filter((i) => loaded.includes(i) || !hasPhoto(items[i].id))
    .at(-1)
  const show = (index: number) => {
    if (index !== current) {
      setSeen([...seen.filter((other) => other !== index), index])
    }
  }
  const load = (index: number) =>
    setLoaded((done) => (done.includes(index) ? done : [...done, index]))

  return (
    <Reveal
      as="section"
      aria-labelledby="events-highlights"
      className="section-y bg-background"
    >
      <div className={homeShellClassName}>
        <h2 id="events-highlights" data-reveal className={homeHeadingClassName}>
          {title}
        </h2>
        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12">
          <ul className="lg:col-span-7">
            {items.map((item, index) => (
              <li
                key={item.id}
                data-reveal
                className="border-foreground/15 lg:border-t lg:last:border-b"
              >
                <Link
                  to={localizedPath(locale, EVENT_PAGE_PATHS[item.id]) as never}
                  onPointerEnter={() => show(index)}
                  onFocus={() => show(index)}
                  className="group flex items-center gap-4 py-3 sm:gap-6 lg:py-5"
                >
                  <EventCover
                    id={item.id}
                    sizes="10rem"
                    className="aspect-[4/3] w-28 shrink-0 cursor-pointer rounded-xl sm:w-40 lg:hidden"
                  />
                  <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-5">
                    <span className="block min-w-0">
                      <span
                        className={cn(
                          "display block text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] transition-colors duration-200",
                          index === current && "lg:text-purple-ink"
                        )}
                      >
                        {item.name}
                      </span>
                      <span className="mt-1.5 block text-body leading-snug text-balance text-muted-foreground">
                        {item.line}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-body leading-snug whitespace-nowrap sm:mt-0">
                      <span className="font-semibold">
                        {EVENT_PAGE_FACTS[item.id].figure}
                      </span>{" "}
                      {item.unit}
                    </span>
                  </span>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                    className="size-5 shrink-0 text-purple-ink transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-1 max-sm:hidden"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <div
            aria-hidden="true"
            data-reveal
            className="flex flex-col gap-4 max-lg:hidden lg:col-span-5"
          >
            <div className="relative isolate flex-1 overflow-clip rounded-4xl">
              {items.map((item, index) =>
                // The first photo to arrive lets the other rows load theirs.
                seen.includes(index) || loaded.length > 1 ? (
                  <div
                    key={item.id}
                    onLoad={() => load(index)}
                    // The one that leaves stays under the next until its fade
                    // ends, then hides. The one on top has no transition, or
                    // leaving early would cut that wait short.
                    className={cn(
                      "absolute inset-0 motion-safe:duration-300",
                      index === shown
                        ? "z-1 transition-none motion-safe:animate-in motion-safe:fade-in-0"
                        : "invisible motion-safe:transition-[visibility]"
                    )}
                  >
                    <EventCover
                      id={item.id}
                      sizes="42vw"
                      className="size-full rounded-none lg:rounded-none"
                    />
                  </div>
                ) : null
              )}
            </div>
            <div
              data-halftone-surface
              className={cn(
                posterClassName,
                "flex items-end gap-5 p-[clamp(1.5rem,2.4vw,2.5rem)]"
              )}
            >
              <HalftoneFigure
                text={EVENT_PAGE_FACTS[items[current].id].figure}
                className="h-32 w-1/2"
              />
              <p className="display text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)]">
                {items[current].unit}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  )
}

export { EventHighlights }
export type { EventHighlightsProps }
