/**
 * Finished events with a page of their own, in the order the site lists them:
 * only the ones that drew the most people or left results to show. Spanish is
 * served at these paths and English under `/en` + the same slug. They share
 * `src/components/events/event-page.tsx`; the words are in
 * `src/content/event-pages-{es,en}.ts` and the figures and photos in
 * `src/content/event-pages.ts`.
 */
export const EVENT_PAGE_PATHS = {
  devday: "/events/devday-exchange-san-salvador",
  buildathon: "/events/cursor-buildathon-san-salvador",
  supabase: "/events/supabase-builder-day-san-salvador",
  hackathon: "/events/cursor-hackathon-san-salvador",
  meetup: "/events/grok-bot-meetup-san-salvador",
  business: "/events/grok-bot-para-negocios",
  cafe: "/events/cafe-cursor-san-salvador",
} as const

export type EventPageId = keyof typeof EVENT_PAGE_PATHS

export const EVENT_PAGE_IDS = Object.keys(
  EVENT_PAGE_PATHS
) as ReadonlyArray<EventPageId>

/** What comes after `/events/` in the address of an event's page. */
export function eventPageSlug(id: EventPageId): string {
  return EVENT_PAGE_PATHS[id].slice("/events/".length)
}

/** The page behind `/events/<slug>`, or undefined when there is none. */
export function eventPageId(slug: string): EventPageId | undefined {
  return EVENT_PAGE_IDS.find((id) => EVENT_PAGE_PATHS[id] === `/events/${slug}`)
}
