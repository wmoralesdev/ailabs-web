import { createFileRoute } from "@tanstack/react-router"

import { SiteLayout } from "@/components/chrome/site-layout"
import { SiteNotFound } from "@/components/chrome/site-not-found"

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
  notFoundComponent: SiteNotFound,
})
