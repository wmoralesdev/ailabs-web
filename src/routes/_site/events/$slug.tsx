import {
  createFileRoute,
  notFound,
  useLoaderData,
} from "@tanstack/react-router"

import { SiteNotFound } from "@/components/chrome/site-not-found"
import { EventPage } from "@/components/events/event-page"
import type { EventPageProps } from "@/components/events/event-page"
import { loadEventPages } from "@/content/event-pages"
import { buildEventPageHead } from "@/lib/event-page-head"
import { EVENT_PAGE_IDS, eventPageId } from "@/lib/event-pages"
import { buildNotFoundHead } from "@/lib/seo"

/** How many other events the page offers at the end. */
const MORE = 3

export const Route = createFileRoute("/_site/events/$slug")({
  loader: async ({ context, params }) => {
    const id = eventPageId(params.slug)
    if (!id) {
      throw notFound()
    }
    const { pages, ...labels } = await loadEventPages(context.locale)
    // The next ones on the list, going back to the top after the last.
    const start = EVENT_PAGE_IDS.indexOf(id) + 1
    const more = Array.from({ length: MORE }, (_, index) => {
      const other = EVENT_PAGE_IDS[(start + index) % EVENT_PAGE_IDS.length]
      const { name, line } = pages[other]
      return { id: other, name, line }
    })
    return { ...context, id, page: pages[id], labels, more }
  },
  head: ({ loaderData, matches }) => {
    if (!loaderData) {
      return buildNotFoundHead(matches[0].context.content)
    }
    const { locale, content, id, page } = loaderData
    return buildEventPageHead({
      locale,
      id,
      page,
      homeLabel: content.events.breadcrumbHome,
      eventsLabel: content.events.label,
    })
  },
  component: EventPageRoute,
  notFoundComponent: SiteNotFound,
})

export function EventPageRoute() {
  // Not `Route.useLoaderData()`: that hook is bound to the Spanish route and
  // throws when this same page renders under /en/events.
  const { id, page, labels, more }: EventPageProps = useLoaderData({
    strict: false,
  })
  return <EventPage id={id} page={page} labels={labels} more={more} />
}
