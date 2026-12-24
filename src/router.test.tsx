// @vitest-environment node
import {
  RouterServer,
  createRequestHandler,
  renderRouterToString,
} from "@tanstack/react-router/ssr/server"
import { describe, expect, it, vi } from "vitest"

import { en } from "@/content/en"
import { es } from "@/content/es"
import { localizedPath } from "@/lib/locale-path"
import { PUBLIC_PAGE_PATHS } from "@/lib/search-aliases"
import { getRouter } from "@/router"

// Vitest skips CSS and hands the root an empty stylesheet URL.
vi.mock("./styles.css?url", () => ({ default: "/styles.css" }))

/** The document a crawler gets: the real route tree, rendered on the server. */
async function requestPage(path: string) {
  const handler = createRequestHandler({
    createRouter: getRouter,
    request: new Request(`http://localhost${path}`),
  })
  const response = await handler(({ router, responseHeaders }) =>
    renderRouterToString({
      router,
      responseHeaders,
      children: <RouterServer router={router} />,
    })
  )
  return { status: response.status, html: await response.text() }
}

describe("server-rendered routes", () => {
  // English pages reuse the Spanish ones, so a hook bound to the Spanish route
  // id (`Route.useLoaderData()`) only breaks the page under /en.
  it.each(
    PUBLIC_PAGE_PATHS.flatMap((path) => [
      { locale: "es", path: localizedPath("es", path) },
      { locale: "en", path: localizedPath("en", path) },
    ])
  )("renders $path in $locale", async ({ locale, path }) => {
    const { status, html } = await requestPage(path)

    expect(status).toBe(200)
    expect(html).toContain(`<html lang="${locale}"`)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it.each([
    { path: "/esto-no-existe", microcopy: es.microcopy },
    { path: "/events/esto-no-existe", microcopy: es.microcopy },
    { path: "/en/esto-no-existe", microcopy: en.microcopy },
    { path: "/en/events/esto-no-existe", microcopy: en.microcopy },
  ])("answers $path with the 404 page", async ({ path, microcopy }) => {
    const { status, html } = await requestPage(path)

    expect(status).toBe(404)
    expect(html.match(/<title>/g)).toHaveLength(1)
    expect(html).toContain('<meta name="robots" content="noindex, nofollow"')
    // Inside the site chrome, with both ways out in the page's language.
    expect(html).toContain("<header")
    expect(html).toContain(microcopy.notFoundCtaHome)
    expect(html).toContain(microcopy.notFoundCtaBooking)
  })
})
