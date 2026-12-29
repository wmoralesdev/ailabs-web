import { createFileRoute } from "@tanstack/react-router"

import { TestimonialRoute } from "@/components/testimonial/testimonial-route"
import { loadTestimonial } from "@/content/testimonial"
import { brandedTitle, buildPageMeta } from "@/lib/seo"

/**
 * `/testimonio`: where people who came to a workshop leave a testimonial. The
 * owner sends the link over WhatsApp, so it stays out of search and out of the
 * site's menus, and what matters of its head is the preview.
 */
export const Route = createFileRoute("/_site/testimonio")({
  loader: async ({ context: { locale } }) => ({
    locale,
    copy: await loadTestimonial(locale),
  }),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ name: "robots", content: "noindex, nofollow" }] }
    }
    const { locale, copy } = loaderData
    return buildPageMeta({
      locale,
      path: "/testimonio",
      title: brandedTitle(copy.metaTitle),
      description: copy.metaDescription,
      noindex: true,
    })
  },
  component: TestimonialRoute,
})
