import { createFileRoute, notFound } from "@tanstack/react-router"

import { SiteNotFound } from "@/components/chrome/site-not-found"
import { buildNotFoundHead } from "@/lib/seo"

/** Every real `/en/…` page matches before this one: the English 404. */
export const Route = createFileRoute("/en/$")({
  beforeLoad: () => {
    throw notFound()
  },
  head: ({ matches }) => buildNotFoundHead(matches[0].context.content),
  notFoundComponent: SiteNotFound,
})
