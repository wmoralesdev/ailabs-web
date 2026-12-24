import { readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { en } from "@/content/en"
import { es } from "@/content/es"
import {
  PUBLIC_PAGE_PATHS,
  SEARCH_ALIASES,
  aliasRedirectHref,
  searchAliasDestination,
} from "@/lib/search-aliases"

const CONSULTING_PAGE = "/consultoria-de-ia-el-salvador"

const CONSULTING_ALIASES = [
  "/consultoria-ia-el-salvador",
  "/consultoria-el-salvador",
  "/agencia-ia-el-salvador",
  "/agencia-de-inteligencia-artificial-el-salvador",
  "/ai-consulting-el-salvador",
  "/ai-agency-el-salvador",
]

const HOME_ALIASES = [
  "/ia-el-salvador",
  "/inteligencia-artificial-el-salvador",
  "/ai-el-salvador",
]

const OTHER_COUNTRY =
  /centroam[eé]rica|central-america|guatemala|honduras|nicaragua|costa-rica|panam[aá]|m[eé]xico|mexico|latinoam[eé]rica|latin-america|colombia|argentina|chile|peru|españa|spain/

describe("search aliases", () => {
  const entries = Object.entries(SEARCH_ALIASES)

  it("sends the retired community pages and workshop microsites to the events index", () => {
    for (const path of [
      "/campus-leader",
      "/aperture",
      "/aperture/join",
      "/me",
      "/u/walter",
      "/U/Walter/",
      "/events/modo-fundador",
      "/events/get-competitive-quick",
      "/events/get-competitive-quick/success",
    ]) {
      expect(searchAliasDestination(path), path).toBe("/events")
    }
    expect(searchAliasDestination("/community")).toBeNull()
    expect(aliasRedirectHref("/en/community")).toBeNull()
    expect(aliasRedirectHref("/en/events/modo-fundador")).toBe("/en/events")
    expect(searchAliasDestination("/use-cases")).toBeNull()
  })

  it("sends the retired recap to the year in stories", () => {
    expect(searchAliasDestination("/recap")).toBe("/wrapped")
    expect(searchAliasDestination("/Recap/")).toBe("/wrapped")
    expect(aliasRedirectHref("/en/recap")).toBe("/en/wrapped")
    expect(aliasRedirectHref("/recap", "?ver=racha")).toBe("/wrapped?ver=racha")
    expect(searchAliasDestination("/wrapped")).toBeNull()
  })

  it("sends the retired redemption and sign-in flows home", () => {
    for (const path of [
      "/redeem",
      "/redeem/",
      "/sign-in",
      "/sign-in/factor-one",
      "/sign-up",
    ]) {
      expect(searchAliasDestination(path), path).toBe("/")
    }
    expect(aliasRedirectHref("/redeem", "?code=abc")).toBe("/?code=abc")
    expect(aliasRedirectHref("/en/redeem")).toBe("/en")
    expect(searchAliasDestination("/redeemable")).toBeNull()
  })

  it("301s each alias to an existing public page and keeps the query", () => {
    expect(entries.length).toBeGreaterThan(0)
    expect(entries.length).toBeLessThanOrEqual(45)
    for (const [alias, destination] of entries) {
      expect(alias).toMatch(/^\/[a-z0-9-]+$/)
      expect(PUBLIC_PAGE_PATHS).toContain(destination)
      expect(alias).not.toBe(destination)
      expect(searchAliasDestination(alias)).toBe(destination)
      expect(searchAliasDestination(`${alias}/`)).toBe(destination)
      expect(searchAliasDestination(alias.toUpperCase())).toBe(destination)
      expect(aliasRedirectHref(alias, "?utm=search", "#services")).toBe(
        `${destination}?utm=search#services`
      )
    }
    expect(aliasRedirectHref("/consultoria-ia-el-salvador")).toBe(
      CONSULTING_PAGE
    )
    expect(
      searchAliasDestination("/consultoria-ia-el-salvador?utm=search")
    ).toBe(CONSULTING_PAGE)
    expect(searchAliasDestination(CONSULTING_PAGE)).toBeNull()
    expect(searchAliasDestination("/consultores-el-salvador")).toBeNull()
    expect(searchAliasDestination("/events")).toBeNull()
    expect(searchAliasDestination("/agendar")).toBeNull()
    expect(searchAliasDestination("/en")).toBeNull()
    expect(searchAliasDestination("/es")).toBeNull()
    expect(aliasRedirectHref("/en/agencia-ia-el-salvador")).toBe(
      "/en/consultoria-de-ia-el-salvador"
    )
    expect(aliasRedirectHref("/en/ia-el-salvador")).toBe("/en")
  })

  it("uses the home, community, and event slugs Daniela named", () => {
    for (const alias of CONSULTING_ALIASES) {
      expect(SEARCH_ALIASES[alias]).toBe(CONSULTING_PAGE)
    }
    expect(SEARCH_ALIASES[CONSULTING_PAGE]).toBeUndefined()
    for (const alias of HOME_ALIASES) {
      expect(SEARCH_ALIASES[alias]).toBe("/")
    }
    expect(SEARCH_ALIASES["/comunidad-de-ia-el-salvador"]).toBe("/community")
    expect(SEARCH_ALIASES["/ai-community-el-salvador"]).toBe("/community")
    expect(aliasRedirectHref("/en/comunidad-whatsapp-el-salvador")).toBe(
      "/en/community"
    )
    expect(SEARCH_ALIASES["/campus-leader-el-salvador"]).toBe("/events")
    for (const alias of [
      "/eventos",
      "/eventos-el-salvador",
      "/eventos-tech-el-salvador",
      "/eventos-de-ia-el-salvador",
      "/tech-events-el-salvador",
      "/ai-events-el-salvador",
    ]) {
      expect(SEARCH_ALIASES[alias]).toBe("/events")
    }
    for (const alias of [
      "/modo-fundador",
      "/taller-modo-fundador",
      "/taller-fundadores-san-salvador",
      "/get-competitive-quick",
      "/taller-get-competitive-quick",
      "/taller-primer-empleo-tech",
    ]) {
      expect(SEARCH_ALIASES[alias], alias).toBe("/events")
    }
    expect(SEARCH_ALIASES["/consultores-el-salvador"]).toBeUndefined()
  })

  it("sends service-shaped aliases to the matching service page", () => {
    expect(SEARCH_ALIASES["/consultor-ia-el-salvador"]).toBe(CONSULTING_PAGE)
    expect(SEARCH_ALIASES["/cursos-ia-el-salvador"]).toBe(
      "/capacitacion-ia-el-salvador"
    )
    expect(SEARCH_ALIASES["/academy"]).toBe("/capacitacion-ia-el-salvador")
    expect(SEARCH_ALIASES["/capacitacion"]).toBe("/capacitacion-ia-el-salvador")
    expect(SEARCH_ALIASES["/automatizacion"]).toBe(
      "/automatizacion-ia-el-salvador"
    )
    expect(SEARCH_ALIASES["/ai-automation-el-salvador"]).toBe(
      "/automatizacion-ia-el-salvador"
    )
    expect(aliasRedirectHref("/en/academy")).toBe(
      "/en/capacitacion-ia-el-salvador"
    )
    expect(aliasRedirectHref("/en/capacitacion")).toBe(
      "/en/capacitacion-ia-el-salvador"
    )
    expect(aliasRedirectHref("/en/automatizacion")).toBe(
      "/en/automatizacion-ia-el-salvador"
    )
  })

  it("does not invent another country, or a country the page does not name", () => {
    for (const alias of Object.keys(SEARCH_ALIASES)) {
      expect(alias).not.toMatch(OTHER_COUNTRY)
      expect(alias).not.toMatch(/consultores/)
    }
    for (const alias of [
      "/get-competitive-quick",
      "/taller-get-competitive-quick",
      "/taller-primer-empleo-tech",
    ]) {
      expect(alias).not.toMatch(/el-salvador|san-salvador/)
    }
  })

  it("stays out of the sitemap, llms.txt, nav, and footer", () => {
    const sitemap = readFileSync("public/sitemap.xml", "utf8")
    const llms = readFileSync("public/llms.txt", "utf8")
    const robots = readFileSync("public/robots.txt", "utf8")
    const published = `${sitemap}\n${llms}\n${robots}`
    const linked = [es, en].flatMap((content) => [
      ...content.chrome.nav.services.items.map((item) => item.href),
      content.chrome.nav.events.href,
      content.chrome.nav.contact.href,
      ...content.chrome.footer.columns.flatMap((column) =>
        column.links.map((link) => link.href)
      ),
      ...content.chrome.footer.legalLinks.map((link) => link.href),
    ])
    for (const alias of Object.keys(SEARCH_ALIASES)) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      expect(published).not.toMatch(
        new RegExp(`(?<![a-z0-9-])${escaped}(?![a-z0-9-])`)
      )
      expect(linked).not.toContain(alias)
    }
  })

  it("is a server 301 on the locale matcher for aliases, not a second page", () => {
    const localeRoute = readFileSync("src/routes/_site/$locale.tsx", "utf8")
    const start = readFileSync("src/start.ts", "utf8")
    const routeTree = readFileSync("src/routeTree.gen.ts", "utf8")
    expect(localeRoute).toContain("statusCode: 301")
    expect(localeRoute).toContain("aliasRedirectHref")
    expect(start).toContain("status: 301")
    expect(start).toContain("aliasRedirectHref")
    expect(`${localeRoute}\n${start}`).not.toMatch(/googlebot|user-agent/i)
    expect(routeTree).toContain("path: '/consultoria-de-ia-el-salvador'")
    for (const alias of Object.keys(SEARCH_ALIASES)) {
      const segment = alias.slice(1)
      expect(routeTree).not.toContain(`path: '${segment}'`)
      expect(routeTree).not.toContain(`path: "${segment}"`)
    }
  })
})
