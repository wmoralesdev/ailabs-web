import { useLoaderData } from "@tanstack/react-router"

import { TestimonialPage } from "@/components/testimonial/testimonial-page"
import type { TestimonialPageProps } from "@/components/testimonial/testimonial-page"

/**
 * What both routes render. Each names it as its own `component`, so the page
 * gets its own chunk and no other page carries it. The hook is not bound to a
 * route because this one renders under two.
 */
function TestimonialRoute() {
  const loaded: TestimonialPageProps = useLoaderData({ strict: false })
  return <TestimonialPage {...loaded} />
}

export { TestimonialRoute }
