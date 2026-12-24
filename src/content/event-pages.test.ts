// @vitest-environment node
import { statSync } from "node:fs"

import sharp from "sharp"
import { describe, expect, it } from "vitest"

import { EVENT_PAGE_FACTS } from "@/content/event-pages"
import { eventPagesEn } from "@/content/event-pages-en"
import { eventPagesEs } from "@/content/event-pages-es"
import { EVENT_PAGE_IDS, EVENT_PAGE_PATHS } from "@/lib/event-pages"

const languages = [eventPagesEs, eventPagesEn]

describe("event page photos", () => {
  it.each(EVENT_PAGE_IDS)("%s has the files its page declares", async (id) => {
    const { photos } = EVENT_PAGE_FACTS[id]
    const folder = EVENT_PAGE_PATHS[id]

    for (const photo of photos) {
      const file = `public${photo.src}`
      expect(photo.src.startsWith(`${folder}/`), file).toBe(true)
      expect(statSync(file).size, file).toBeLessThan(400 * 1024)
      // The gallery reserves its rows from these numbers before the photo loads.
      const { width, height } = await sharp(file).metadata()
      expect({ width, height }, file).toEqual({
        width: photo.width,
        height: photo.height,
      })
    }

    if (photos.length > 0) {
      const share = await sharp(`public${folder}/share.jpg`).metadata()
      expect(share).toMatchObject({ format: "jpeg", width: 1200, height: 630 })
      const thumb = await sharp(`public${folder}/thumb.webp`).metadata()
      expect(thumb).toMatchObject({ format: "webp", width: 480, height: 360 })
    }
  })

  it.each(EVENT_PAGE_IDS)("%s describes each photo in both languages", (id) => {
    const { photos } = EVENT_PAGE_FACTS[id]
    for (const { pages } of languages) {
      const alts = pages[id].photos ?? []
      expect(alts).toHaveLength(photos.length)
      expect(new Set(alts).size).toBe(alts.length)
    }
  })

  it.each(EVENT_PAGE_IDS)("%s shows each photo once", (id) => {
    const { photos, story, ledger, cover } = EVENT_PAGE_FACTS[id]
    const shown = [
      ...story.filter((item) => typeof item === "number"),
      ...(ledger?.kind === "editions" ? ledger.photos : []),
    ]
    // The first one already opens the page.
    expect(shown).not.toContain(0)
    expect(new Set(shown).size).toBe(shown.length)
    for (const index of shown) {
      expect(photos[index], `photo ${index}`).toBeDefined()
    }
    // The lists need something to stand for the event.
    expect(photos.length > 0 || cover !== undefined).toBe(true)
  })
})

describe("event page figures", () => {
  it.each(EVENT_PAGE_IDS)("%s has a share for each answer", (id) => {
    const { shares } = EVENT_PAGE_FACTS[id]
    for (const { pages } of languages) {
      expect(pages[id].answers?.labels.length).toBe(shares?.length)
    }
  })

  it.each(EVENT_PAGE_IDS)("%s has something to show with each row", (id) => {
    const { ledger } = EVENT_PAGE_FACTS[id]
    for (const { pages } of languages) {
      const rows = pages[id].ledger?.rows
      if (!ledger) {
        expect(rows).toBeUndefined()
        continue
      }
      const art = ledger.kind === "talks" ? ledger.prints : ledger.links
      expect(rows).toHaveLength(art.length)
      if (ledger.kind === "editions") {
        expect(rows).toHaveLength(ledger.photos.length)
      }
      if (ledger.kind === "talks") {
        expect(rows?.every((row) => row.by && row.detail)).toBe(true)
      }
    }
  })
})
