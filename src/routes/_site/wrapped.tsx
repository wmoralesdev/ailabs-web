import { createFileRoute, notFound } from "@tanstack/react-router"

import { FIXTURE } from "@/components/wrapped/data"
import { WrappedStage } from "@/components/wrapped/player"
import { STORIES } from "@/components/wrapped/stories"
import { isRecapEnabled } from "@/lib/recap-flag"

type WrappedSearch = { ver?: string }

/**
 * `/wrapped`: the community year as Wrapped-style stories. While the look is
 * under review it runs only in `vite dev`, on a made-up member, so no
 * community data is involved. `?ver=` opens a story by id.
 */
export const Route = createFileRoute("/_site/wrapped")({
  validateSearch: (search: Record<string, unknown>): WrappedSearch => ({
    ver: typeof search.ver === "string" ? search.ver : undefined,
  }),
  beforeLoad: () => {
    if (!import.meta.env.DEV || !isRecapEnabled()) throw notFound()
  },
  head: () => ({
    meta: [
      { title: "Tu 2026 en Ai Labs" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: WrappedPage,
})

function WrappedPage() {
  const { ver } = Route.useSearch()
  return <WrappedStage stories={STORIES} data={FIXTURE} focus={ver} />
}
