import type { EventPageContent, Locale } from "@/content"
import { EVENT_PAGE_FACTS } from "@/content/event-pages"
import { lumaEvents } from "@/content/luma-events"
import { EVENT_PAGE_PATHS } from "@/lib/event-pages"
import type { EventPageId } from "@/lib/event-pages"
import { isoInTimeZone } from "@/lib/events-index-head"
import {
  SITE_NAME,
  SITE_URL,
  absolutePageUrl,
  absoluteUrl,
  buildPageMeta,
} from "@/lib/seo"
import type { PageHead } from "@/lib/seo"

/**
 * Head for one finished event. The JSON-LD is its breadcrumb and an `Event`
 * with the dates Luma published and a `sameAs` to that listing; a page about
 * several editions is an `EventSeries` that holds one `Event` for each.
 */
export function buildEventPageHead(input: {
  locale: Locale
  id: EventPageId
  page: EventPageContent
  homeLabel: string
  eventsLabel: string
}): PageHead {
  const { locale, id, page } = input
  const facts = EVENT_PAGE_FACTS[id]
  const path = EVENT_PAGE_PATHS[id]
  const url = absolutePageUrl(path, locale)
  const photo = facts.photos.at(0)
  const editions = lumaEvents
    .filter((event) => facts.luma.includes(event.id))
    .sort((a, b) => a.startAt.localeCompare(b.startAt))

  const shared = {
    location: {
      "@type": "Place",
      name: page.where,
      address: {
        "@type": "PostalAddress",
        addressLocality: facts.city,
        addressCountry: "SV",
      },
    },
    organizer: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
  }
  const node = (event: (typeof editions)[number]) => {
    const endAt = facts.endAt ?? event.endAt
    return {
      "@type": "Event",
      name: event.name,
      startDate: isoInTimeZone(event.startAt, event.timezone),
      ...(endAt ? { endDate: isoInTimeZone(endAt, event.timezone) } : {}),
      sameAs: event.href,
      ...shared,
    }
  }
  const about = {
    "@id": `${url}#event`,
    url,
    description: page.metaDescription,
    inLanguage: locale,
    ...(facts.photos.length > 0
      ? { image: facts.photos.map((item) => absoluteUrl(item.src)) }
      : {}),
  }
  const first = editions[0]
  const last = editions[editions.length - 1]

  const breadcrumb = [
    { name: input.homeLabel, item: absolutePageUrl("/", locale) },
    { name: input.eventsLabel, item: absolutePageUrl("/events", locale) },
    { name: page.name, item: url },
  ]

  return {
    ...buildPageMeta({
      locale,
      path,
      title: page.metaTitle,
      description: page.metaDescription,
      // The first photo cropped to 1200x630 as a JPEG, which every app that
      // previews links can show.
      image: photo
        ? {
            url: absoluteUrl(`${path}/share.jpg`),
            alt: page.photos?.[0] ?? page.headline,
            width: 1200,
            height: 630,
          }
        : undefined,
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: breadcrumb.map((crumb, index) => ({
                "@type": "ListItem",
                position: index + 1,
                ...crumb,
              })),
            },
            editions.length > 1
              ? {
                  "@type": "EventSeries",
                  name: page.headline,
                  startDate: isoInTimeZone(first.startAt, first.timezone),
                  endDate: isoInTimeZone(
                    last.endAt ?? last.startAt,
                    last.timezone
                  ),
                  ...shared,
                  ...about,
                  subEvent: editions.map(node),
                }
              : { ...node(first), ...about },
          ],
        }),
      },
    ],
  }
}
