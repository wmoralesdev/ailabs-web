import { existsSync, readFileSync } from "node:fs"

import { describe, expect, it } from "vitest"

import { en } from "@/content/en"
import { es } from "@/content/es"
import {
  formatLumaPlace,
  formatLumaWhen,
  splitListedEvents,
  splitLumaEvents,
  walterEventsCalendarUrl,
} from "@/content/luma-event-format"
import { lumaEvents } from "@/content/luma-events"
import { buildEventsIndexHead } from "@/lib/events-index-head"

const fetchedAt = new Date("2026-10-18T12:00:00.000Z")

describe("events index", () => {
  it("uses the Spanish title on the Spanish URL and English on /en/events", () => {
    expect(es.events.headline).toBe("Talleres y eventos de IA en San Salvador")
    expect(es.events.metaTitle).toBe(`${es.events.headline} | Ai Labs`)
    expect(es.events.metaTitle.length).toBeLessThanOrEqual(60)
    expect(es.events.metaDescription).toContain("Luma")
    expect(es.events.breadcrumbHome).toBe("Inicio")
    expect(en.events.headline).toBe("AI workshops and events in San Salvador")
    expect(en.events.metaTitle).toBe(`${en.events.headline} | Ai Labs`)
    expect(en.events.metaDescription).toContain("Luma")
    expect(en.events.breadcrumbHome).toBe("Home")
    for (const content of [es, en]) {
      expect(content.events.tracks).toHaveLength(2)
      expect(content.events.intro.length).toBeLessThanOrEqual(160)
      expect(content.events.metaDescription.length).toBeGreaterThanOrEqual(110)
      expect(content.events.metaDescription.length).toBeLessThanOrEqual(160)
    }
  })

  it("lists the public Luma events once, with only published fields", () => {
    // `pnpm events:sync` grows this list, so nothing here pins its length.
    const total = lumaEvents.length
    expect(total).toBeGreaterThanOrEqual(65)
    expect(new Set(lumaEvents.map((event) => event.id)).size).toBe(total)
    expect(new Set(lumaEvents.map((event) => event.href)).size).toBe(total)
    for (const event of lumaEvents) {
      expect(event.href).toMatch(/^https:\/\/luma\.com\/[a-z0-9-]+$/)
      expect(event.hosts.length).toBeGreaterThan(0)
      expect(event.timezone.length).toBeGreaterThan(0)
    }

    const devday = lumaEvents.find(
      (event) => event.href === "https://luma.com/0vam8okf"
    )
    expect(devday?.name).toBe("DevDay Exchange Community: San Salvador")
    expect(devday?.hosts).toEqual(["Walter Morales", "Daniela Huezo"])
    expect(formatLumaPlace(devday!, "es")).toBe(
      "Biblioteca Nacional de El Salvador (BINAES), San Salvador, El Salvador"
    )
    expect(formatLumaPlace(devday!, "en")).toContain("National Library")
    expect(formatLumaWhen(devday!, "es")).toMatch(/2026/)
    expect(formatLumaWhen(devday!, "es")).toMatch(/octubre/i)
    expect(formatLumaWhen(devday!, "en")).toMatch(/October/)

    const guatemala = lumaEvents.find(
      (event) => event.href === "https://luma.com/hrf7a7di"
    )
    expect(formatLumaPlace(guatemala!, "es")).toBe(
      "Tec, Ciudad de Guatemala, Guatemala"
    )

    const githubLab = lumaEvents.find(
      (event) => event.href === "https://luma.com/7qz86dry"
    )
    expect(githubLab?.name).toBe("Github Essentials Lab")
    expect(githubLab?.hosts).toEqual([
      "IEEE UEES SB",
      "Walter Morales",
      "Daniela Huezo",
    ])
    expect(formatLumaPlace(githubLab!, "es")).toBe(
      "Universidad Evangélica de El Salvador, San Salvador, El Salvador"
    )
    expect(formatLumaPlace(githubLab!, "en")).toContain(
      "Evangelical University of El Salvador"
    )

    const hiddenPlace = lumaEvents.find(
      (event) => event.href === "https://luma.com/uf2mpfis"
    )
    expect(hiddenPlace?.name).toBe("Cursor Workshop El Salvador")
    expect(hiddenPlace?.place).toBeUndefined()
    expect(formatLumaPlace(hiddenPlace!, "es")).toBeNull()

    expect(JSON.stringify(lumaEvents)).not.toMatch(
      /por confirmar|unconfirmed|la página dice|share\.google/i
    )
    expect(`${es.events.intro} ${en.events.intro}`).not.toMatch(
      /por confirmar|unconfirmed|la página dice/i
    )
  })

  it("sorts upcoming events before past events", () => {
    const { upcoming, past } = splitLumaEvents(fetchedAt)
    expect(upcoming.slice(0, 4).map((event) => event.href)).toEqual([
      "https://luma.com/q0l9hdwo",
      "https://luma.com/0vam8okf",
      "https://luma.com/7qz86dry",
      "https://luma.com/hmkn0egv",
    ])
    expect(past[0]?.href).toBe("https://luma.com/spacexai-ikz6")
    expect(past).toHaveLength(52)
    for (let index = 1; index < past.length; index += 1) {
      expect(past[index - 1].startAt >= past[index].startAt).toBe(true)
    }
  })

  it("lists every upcoming event and the past ones of the month", () => {
    const october = splitListedEvents(fetchedAt)
    expect(october.upcoming.slice(0, 4).map((event) => event.href)).toEqual([
      "https://luma.com/q0l9hdwo",
      "https://luma.com/0vam8okf",
      "https://luma.com/7qz86dry",
      "https://luma.com/hmkn0egv",
    ])
    expect(october.past.map((event) => event.href)).toEqual([
      "https://luma.com/spacexai-ikz6",
      "https://luma.com/x36xff8j",
      "https://luma.com/hrf7a7di",
    ])

    const stillOctober = splitListedEvents(new Date("2026-11-01T05:30:00.000Z"))
    expect(stillOctober.past).toHaveLength(7)
    // Upcoming ones show before their month starts.
    expect(stillOctober.upcoming.map((event) => event.name)).toContain(
      "Grok Bot for Business Owners (San Salvador)"
    )

    const december = splitListedEvents(new Date("2026-12-22T18:00:00.000Z"))
    expect(december.past.map((event) => event.name)).toContain(
      "Grok Bot for Business Owners (San Salvador)"
    )

    expect(splitListedEvents(new Date("2099-01-15T18:00:00.000Z"))).toEqual({
      upcoming: [],
      past: [],
    })
    expect(walterEventsCalendarUrl).toBe("https://luma.com/user/wmoralesdev")
  })

  it("uses the community photos sent for the events page", () => {
    expect(es.events.photos.map((photo) => photo.src)).toEqual(
      en.events.photos.map((photo) => photo.src)
    )
    expect(es.events.photos).toHaveLength(18)
    expect(new Set(es.events.photos.map((photo) => photo.src)).size).toBe(18)
    expect(es.events.photos.map((photo) => photo.alt)).not.toEqual(
      en.events.photos.map((photo) => photo.alt)
    )
    expect(es.events.photosCaption).toBe(
      "Crédito: Ai Labs. Fotos de nuestros eventos en San Salvador."
    )
    expect(en.events.photosCaption).toBe(
      "Credit: Ai Labs. Photos from our events in San Salvador."
    )
    for (const photo of es.events.photos) {
      expect(photo.alt.startsWith("Evento de Ai Labs en San Salvador. ")).toBe(
        true
      )
      expect(photo.alt).not.toMatch(/Tribe|GDG/)
    }
    for (const photo of en.events.photos) {
      expect(photo.alt.startsWith("Ai Labs event in San Salvador. ")).toBe(true)
      expect(photo.alt).not.toMatch(/Tribe|GDG/)
    }
    for (const photo of [...es.events.photos, ...en.events.photos]) {
      expect(photo.alt.trim().length).toBeGreaterThan(20)
      expect(photo.src.startsWith("/events/community/")).toBe(true)
      expect(photo.src.endsWith(".webp")).toBe(true)
      expect(existsSync(`public${photo.src}`)).toBe(true)
    }
  })

  it("renders one index for both languages, with no bot-specific copy", () => {
    const route = readFileSync("src/routes/_site/events/index.tsx", "utf8")
    expect(route).toContain("buildEventsIndexHead")
    expect(route).toContain("<EventsIndex")
    // Bound to the Spanish route, this throws on `/en/events`.
    expect(route).not.toContain("Route.useLoaderData")
    expect(route).not.toMatch(
      /googlebot|user-agent|noindex|FAQPage|buildFaqJsonLd/i
    )
  })

  it("describes the Spanish page and the events it renders", () => {
    const head = buildEventsIndexHead({
      locale: "es",
      events: es.events,
      now: fetchedAt,
    })
    const title = head.meta.find((tag) => tag.title)?.title
    const description = head.meta.find(
      (tag) => tag.name === "description"
    )?.content
    const document = JSON.parse(head.scripts[0]?.children ?? "{}") as {
      "@graph": Array<{
        "@type": string
        "@id"?: string
        name?: string
        description?: string
        startDate?: string
        url?: string
        areaServed?: { "@type": string; name?: string }
        organizer?: { "@type"?: string; name?: string; url?: string }
        location?: {
          name?: string
          address?: { addressLocality?: string; addressCountry?: string }
        }
        itemListElement?: Array<{
          name?: string
          url?: string
          item?: { "@id"?: string; "@type"?: string; name?: string }
        }>
      }>
    }
    const types = document["@graph"].map((node) => node["@type"])
    const list = document["@graph"].find((node) => node["@type"] === "ItemList")
    const events = document["@graph"].filter(
      (node) => node["@type"] === "Event"
    )
    const guatemala = events.find((event) => event.name?.includes("Guatemala"))

    expect(title).toBe(es.events.metaTitle)
    expect(description).toBe(es.events.metaDescription)
    expect(description).toMatch(/El Salvador/)
    expect(description).toMatch(/Luma/)
    expect(head.links).toEqual([
      { rel: "canonical", href: "https://www.ailabs.sv/events" },
      {
        rel: "alternate",
        href: "https://www.ailabs.sv/events",
        hrefLang: "es",
      },
      {
        rel: "alternate",
        href: "https://www.ailabs.sv/en/events",
        hrefLang: "en",
      },
      {
        rel: "alternate",
        href: "https://www.ailabs.sv/events",
        hrefLang: "x-default",
      },
    ])
    expect(head.meta.find((tag) => tag.property === "og:image")?.content).toBe(
      "https://www.ailabs.sv/events/community/01-group-hall.webp"
    )
    expect(head.meta.find((tag) => tag.name === "twitter:card")?.content).toBe(
      "summary_large_image"
    )
    expect(types.filter((type) => type !== "Event")).toEqual([
      "BreadcrumbList",
      "ItemList",
      "ImageGallery",
    ])
    const listed = splitListedEvents(fetchedAt)
    expect(events.map((event) => event.url)).toEqual(
      [...listed.upcoming, ...listed.past].map((event) => event.href)
    )
    const gallery = document["@graph"].find(
      (node) => node["@type"] === "ImageGallery"
    ) as {
      description?: string
      image?: Array<{
        caption?: string
        creditText?: string
        creator?: { name?: string }
      }>
    }
    expect(gallery.description).toBe(es.events.photosCaption)
    expect(gallery.description).toMatch(/Crédito: Ai Labs/)
    expect(gallery.image).toHaveLength(es.events.photos.length)
    for (const image of gallery.image ?? []) {
      expect(image.caption).toMatch(/^Evento de Ai Labs en San Salvador\./)
      expect(image.caption).not.toMatch(/Tribe|GDG/)
      expect(image.creditText).toBe("Ai Labs")
      expect(image.creator?.name).toBe("Ai Labs")
    }
    expect(
      head.meta.find((tag) => tag.property === "og:image:alt")?.content
    ).toBe(es.events.photos[0]?.alt)
    expect(JSON.stringify(document["@graph"][0])).toContain('"name":"Inicio"')
    expect(JSON.stringify(document["@graph"][0])).toContain('"name":"Eventos"')
    expect(JSON.stringify(document)).not.toMatch(/FAQPage/)
    expect(list?.description).toBe(es.events.intro)
    expect(list?.areaServed).toEqual({
      "@type": "Country",
      name: "El Salvador",
    })
    expect(
      events
        .filter((event) => event.startDate?.startsWith("2026-10"))
        .map((event) => event.name)
    ).toEqual([
      "ElevenCreative Workshop",
      "DevDay Exchange Community: San Salvador",
      "Github Essentials Lab",
      "??? Cowork",
      "Grok Bot Workshop San Salvador",
      "Grok Bot Meetup San Salvador",
      "Ciudad de Guatemala - Clerk Meetup",
    ])
    expect(list?.itemListElement?.map((entry) => entry.item?.["@id"])).toEqual(
      events.map((event) => event["@id"])
    )
    expect(events[0]?.startDate).toBe("2026-10-23T14:00:00-06:00")
    expect(guatemala?.startDate).toBe("2026-10-09T14:00:00-06:00")
    expect(guatemala?.location).toMatchObject({
      name: "Tec",
      address: {
        addressLocality: "Ciudad de Guatemala",
        addressCountry: "Guatemala",
      },
    })
    expect(guatemala?.organizer).toEqual({
      "@type": "Organization",
      "@id": "https://www.ailabs.sv/#organization",
      name: "Ai Labs",
      url: "https://www.ailabs.sv",
    })
    expect(guatemala?.url).toBe("https://luma.com/hrf7a7di")
    expect(JSON.stringify(guatemala)).not.toMatch(/El Salvador/)
    expect(JSON.stringify(document)).not.toMatch(
      /latinoam[eé]rica|latin america|centroam[eé]rica|central america|attendeeCount|eventAttendance|eventStatus/i
    )
  })

  it("publishes no Event nodes when the page lists none", () => {
    const head = buildEventsIndexHead({
      locale: "es",
      events: es.events,
      now: new Date("2099-01-15T18:00:00.000Z"),
    })
    const document = JSON.parse(head.scripts[0]?.children ?? "{}") as {
      "@graph": Array<{
        "@type": string
        numberOfItems?: number
        startDate?: string
      }>
    }
    const events = document["@graph"].filter(
      (node) => node["@type"] === "Event"
    )
    const list = document["@graph"].find((node) => node["@type"] === "ItemList")
    expect(events).toEqual([])
    expect(list?.numberOfItems).toBe(0)
  })
})
