import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { EventCover } from "@/components/events/event-cover"
import { Reveal } from "@/components/halftone/reveal"
import {
  homeHeadingClassName,
  homeShellClassName,
} from "@/components/home/home-styles"
import type { EventPageContent, Locale } from "@/content"
import { EVENT_PAGE_PATHS } from "@/lib/event-pages"
import type { EventPageId } from "@/lib/event-pages"
import { localizedPath } from "@/lib/locale-path"

type EventMoreItem = { id: EventPageId } & Pick<
  EventPageContent,
  "name" | "line"
>

type EventMoreProps = {
  locale: Locale
  title: string
  allLabel: string
  items: ReadonlyArray<EventMoreItem>
}

/** Other events with a page, each one under the photo that opens it. */
function EventMore({ locale, title, allLabel, items }: EventMoreProps) {
  return (
    <Reveal as="section" aria-labelledby="event-more">
      <div className={homeShellClassName}>
        <div
          data-reveal
          className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2"
        >
          <h2 id="event-more" className={homeHeadingClassName}>
            {title}
          </h2>
          <Link
            to={localizedPath(locale, "/events") as never}
            className="text-action"
          >
            {allLabel}
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              strokeWidth={2}
              className="size-4"
            />
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-4 gap-y-6 md:mt-14 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} data-reveal>
              <Link
                to={localizedPath(locale, EVENT_PAGE_PATHS[item.id]) as never}
                className="group flex items-center gap-4 md:flex-col md:items-stretch md:gap-5"
              >
                <EventCover
                  id={item.id}
                  sizes="(min-width: 768px) 33vw, 7rem"
                  className="aspect-[4/3] shrink-0 cursor-pointer rounded-xl max-md:w-28 md:rounded-2xl lg:rounded-2xl"
                />
                <span className="min-w-0">
                  <span className="display block text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] transition-colors duration-200 group-hover:text-purple-ink">
                    {item.name}
                  </span>
                  <span className="mt-1.5 block text-body leading-snug text-balance text-muted-foreground">
                    {item.line}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}

export { EventMore }
export type { EventMoreItem }
