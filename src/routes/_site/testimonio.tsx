import { createFileRoute } from "@tanstack/react-router"

import { TestimonialRoute } from "@/components/testimonial/testimonial-route"
import { EVENT_PAGE_FACTS, loadEventPages } from "@/content/event-pages"
import { loadTestimonial } from "@/content/testimonial"
import {
  EVENT_PAGE_IDS,
  EVENT_PAGE_PATHS,
  eventPageId,
  eventPageSlug,
} from "@/lib/event-pages"
import { fill } from "@/lib/fill"
import { absoluteUrl, brandedTitle, buildPageMeta } from "@/lib/seo"

/** `?evento=` is the slug of an event's page; anything else is dropped. */
type TestimonialSearch = { evento?: string }

/**
 * `/testimonio`: the form where people leave a testimonial. The owner sends the
 * link over WhatsApp, so it stays out of search and out of the site's menus,
 * and what matters of its head is the preview. A link to one event is previewed
 * with that event's name and photo.
 */
export const Route = createFileRoute("/_site/testimonio")({
  // Named even when it is dropped: the router keeps what is left out as it came.
  validateSearch: (search: Record<string, unknown>): TestimonialSearch => ({
    evento:
      typeof search.evento === "string" && eventPageId(search.evento)
        ? search.evento
        : undefined,
  }),
  loader: async ({ context: { locale } }) => {
    const [copy, { pages }] = await Promise.all([
      loadTestimonial(locale),
      loadEventPages(locale),
    ])
    const events = EVENT_PAGE_IDS.map((id) => ({
      slug: eventPageSlug(id),
      name: pages[id].name,
    }))
    return { locale, copy, events }
  },
  head: ({ loaderData, match }) => {
    if (!loaderData) {
      return { meta: [{ name: "robots", content: "noindex, nofollow" }] }
    }
    const { locale, copy, events } = loaderData
    const { evento } = match.search
    const event = events.find(({ slug }) => slug === evento)
    const id = event && eventPageId(event.slug)
    return buildPageMeta({
      locale,
      path: event ? `/testimonio?evento=${event.slug}` : "/testimonio",
      title: brandedTitle(
        event
          ? fill(copy.eventMetaTitle, { event: event.name })
          : copy.metaTitle
      ),
      description: copy.metaDescription,
      noindex: true,
      image:
        event && id && EVENT_PAGE_FACTS[id].photos.length > 0
          ? {
              url: absoluteUrl(`${EVENT_PAGE_PATHS[id]}/share.jpg`),
              alt: event.name,
            }
          : undefined,
    })
  },
  component: TestimonialRoute,
})
