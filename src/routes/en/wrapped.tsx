import { createFileRoute, notFound } from "@tanstack/react-router"

import { WRAPPED_YEAR, fill } from "@/components/wrapped/data"
import { WrappedPage } from "@/components/wrapped/wrapped-page"
import { isRecapEnabled } from "@/lib/recap-flag"
import { buildPageMeta } from "@/lib/seo"

type WrappedSearch = { ver?: string; demo?: string }

/**
 * `/en/wrapped`: the signed-in member's year as Wrapped-style stories. Behind
 * the recap flag like `/recap`; `?ver=` opens a story by id and, in
 * `vite dev`, `?demo=` picks who to preview.
 */
export const Route = createFileRoute("/en/wrapped")({
  validateSearch: (search: Record<string, unknown>): WrappedSearch => ({
    ver: typeof search.ver === "string" ? search.ver : undefined,
    demo: typeof search.demo === "string" ? search.demo : undefined,
  }),
  beforeLoad: () => {
    // Hidden until the owner turns on VITE_RECAP_ENABLED.
    if (!isRecapEnabled()) throw notFound()
  },
  loader: ({ context }) => context,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ name: "robots", content: "noindex, nofollow" }] }
    }
    const { locale, content } = loaderData
    return buildPageMeta({
      locale,
      path: "/wrapped",
      title: fill(content.wrapped.metaTitle, { year: WRAPPED_YEAR }),
      description: content.wrapped.metaDescription,
      noindex: true,
    })
  },
  component: WrappedRoute,
})

function WrappedRoute() {
  const { locale, content } = Route.useRouteContext()
  const { ver, demo } = Route.useSearch()
  return (
    <WrappedPage
      locale={locale}
      copy={content.wrapped}
      focus={ver}
      demo={demo}
    />
  )
}
