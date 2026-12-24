import { createFileRoute, notFound, redirect } from "@tanstack/react-router"

import { SiteNotFound } from "@/components/chrome/site-not-found"
import { isLocale } from "@/content"
import { aliasRedirectHref } from "@/lib/search-aliases"
import { buildNotFoundHead } from "@/lib/seo"

/**
 * `/es` still 301s to the unprefixed Spanish URL. `/en` is a real prefix
 * handled by `src/routes/en`. Search aliases (one segment in) 301 here when
 * they are not a locale. Unknown segments are the 404: this route catches its
 * own, because a layout that catches one is replaced by it, header and all.
 */
export const Route = createFileRoute("/_site/$locale")({
  beforeLoad: ({ params, location }) => {
    if (isLocale(params.locale)) {
      return
    }

    const href = aliasRedirectHref(
      `/${params.locale}`,
      location.searchStr,
      location.hash
    )
    if (!href) {
      throw notFound()
    }

    throw redirect({
      href,
      statusCode: 301,
    })
  },
  head: ({ matches }) => buildNotFoundHead(matches[0].context.content),
  notFoundComponent: SiteNotFound,
})
