import { createFileRoute, useLoaderData } from "@tanstack/react-router"

import { EventsIndex } from "@/components/events/events-index"
import type { EventHighlightsProps } from "@/components/events/event-highlights"
import { loadEventPages } from "@/content/event-pages"
import { EVENT_PAGE_IDS } from "@/lib/event-pages"
import { buildEventsIndexHead } from "@/lib/events-index-head"
import { useLocaleContext } from "@/lib/locale-context"

export const Route = createFileRoute("/_site/events/")({
  loader: async ({ context }) => {
    const { indexTitle, pages } = await loadEventPages(context.locale)
    return {
      ...context,
      now: new Date().toISOString(),
      highlights: {
        title: indexTitle,
        items: EVENT_PAGE_IDS.map((id) => {
          const { name, line, unit } = pages[id]
          return { id, name, line, unit }
        }),
      },
    }
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {}
    }
    const { locale, content, now } = loaderData
    return buildEventsIndexHead({
      locale,
      events: content.events,
      now: new Date(now),
    })
  },
  component: EventsIndexPage,
})

export function EventsIndexPage() {
  const { locale, content } = useLocaleContext()
  // Not `Route.useLoaderData()`: that hook is bound to the Spanish route and
  // throws when this same page renders under /en/events.
  const {
    now,
    highlights,
  }: { now: string; highlights: Omit<EventHighlightsProps, "locale"> } =
    useLoaderData({ strict: false })

  return (
    <EventsIndex
      locale={locale}
      content={content}
      now={new Date(now)}
      highlights={highlights}
    />
  )
}
