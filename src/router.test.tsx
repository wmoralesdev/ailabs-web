// @vitest-environment node
import {
  RouterServer,
  createRequestHandler,
  renderRouterToString,
} from "@tanstack/react-router/ssr/server"
import { readFileSync } from "node:fs"

import { describe, expect, it, vi } from "vitest"

import { en } from "@/content/en"
import { es } from "@/content/es"
import { testimonialEn } from "@/content/testimonial-en"
import { testimonialEs } from "@/content/testimonial-es"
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
  return {
    status: response.status,
    location: response.headers.get("location"),
    html: await response.text(),
  }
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

describe("the testimonial page", () => {
  const HACKATHON = "cursor-hackathon-san-salvador"

  /** The answer that the first question arrives with. */
  const chosen = (html: string) =>
    /<option(?=[^>]* selected="")[^>]* value="([^"]*)"/.exec(html)?.[1]

  it.each([
    { path: "/testimonio", locale: "es", copy: testimonialEs },
    { path: "/en/testimonio", locale: "en", copy: testimonialEn },
  ])(
    "answers $path out of search and with a preview",
    async ({ path, locale, copy }) => {
      const { status, html } = await requestPage(path)

      expect(status).toBe(200)
      expect(html).toContain(`<html lang="${locale}"`)
      expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
      expect(html).toContain('<meta name="robots" content="noindex, nofollow"')
      expect(html).not.toContain("hreflang")
      // What WhatsApp shows of the link.
      for (const tag of ["og:title", "og:description", "og:image"]) {
        expect(html).toContain(`property="${tag}"`)
      }
      expect(html).toContain(`<title>${copy.metaTitle}`)
      expect(html).toContain(`content="${copy.metaDescription}"`)
      // The form is there before any script, with nothing chosen or accepted.
      expect(html).toContain('name="quote"')
      expect(chosen(html)).toBe("")
      expect(html).not.toMatch(/<input[^>]* checked/)
    }
  )

  it("chooses the event of the link and names it in the preview", async () => {
    const { html } = await requestPage(`/testimonio?evento=${HACKATHON}`)
    expect(chosen(html)).toBe(HACKATHON)
    expect(html).toMatch(/<title>[^<]*Cursor Hackathon/)
    expect(html).toContain(`/events/${HACKATHON}/share.jpg`)
  })

  it.each([
    ["/testimonio?evento=no-existe", "/testimonio"],
    ["/testimonio?evento=", "/testimonio"],
    ["/testimonio?evento=otro&evento=empresa", "/testimonio"],
    ["/en/testimonio?evento=%3Cscript%3E", "/en/testimonio"],
    ["/testimonio?evento=no-existe&utm_source=wa", "/testimonio?utm_source=wa"],
  ])("drops the unknown event of %s", async (path, clean) => {
    const { status, location } = await requestPage(path)
    expect(status).toBe(307)
    expect(location).toBe(clean)

    // It is the form with nothing chosen, not the first event of the list.
    const { html } = await requestPage(clean)
    expect(chosen(html)).toBe("")
  })

  it("is only reached by its link", async () => {
    const { html } = await requestPage("/")
    for (const published of [
      html,
      readFileSync("public/sitemap.xml", "utf8"),
      readFileSync("public/llms.txt", "utf8"),
    ]) {
      expect(published).not.toContain("/testimonio")
    }
  })
})
