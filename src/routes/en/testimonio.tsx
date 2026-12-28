import { createFileRoute } from "@tanstack/react-router"

import { TestimonialRoute } from "@/components/testimonial/testimonial-route"
import { reuseSitePage } from "@/lib/reuse-site-page"
import { Route as SiteRoute } from "@/routes/_site/testimonio"

export const Route = createFileRoute("/en/testimonio")({
  ...(reuseSitePage(SiteRoute.options) as object),
  // Named here so this route also splits its page and preloads it.
  component: TestimonialRoute,
})
