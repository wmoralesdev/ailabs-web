import type { BookingTopic } from "@/content/booking"
import type { EventPagesContent, Locale } from "@/content/types"
import type { EventPageId } from "@/lib/event-pages"
import type { HalftoneGlyphName } from "@/lib/halftone-glyphs"

/**
 * A photo the owner chose, in `public/events/<slug>/`: WebP, 1920px, q80. What
 * it shows is said in the page's `photos`, in the same order.
 */
export type EventPagePhoto = {
  src: string
  width: number
  height: number
  /** What stays in view when it is cropped (`focus` of `HalftoneLens`). */
  focus?: readonly [x: number, y: number]
}

/** Something `HalftoneFigure` prints: a few characters or a picture. */
export type EventPrint = { text: string } | { glyph: HalftoneGlyphName }

/**
 * How the page shows its `ledger`, with one item for each of its rows: the
 * talks as posters, the finalists as a podium, the editions with a photo of
 * each one (its position in `photos`).
 */
export type EventLedgerView =
  | { kind: "talks"; prints: readonly EventPrint[] }
  | { kind: "podium"; links: readonly string[] }
  | { kind: "editions"; photos: readonly number[]; links: readonly string[] }

export type EventPageFacts = {
  /** Printed as live halftone; the page says in words what it counts. */
  figure: string
  /** Its events in `luma-events.ts`, oldest first: dates and Luma links. */
  luma: readonly [string, ...string[]]
  /** When Luma has the wrong closing time. */
  endAt?: string
  city: string
  /** Over each part of the story: a photo, by its position, or a print. */
  story: readonly [
    number | EventPrint,
    number | EventPrint,
    number | EventPrint,
  ]
  /** Percentages, in the order of the page's `answers.labels`. */
  shares?: readonly number[]
  ledger?: EventLedgerView
  /** What the booking page opens with (`?tema=`). */
  topic: BookingTopic
  /**
   * The first one opens the page and stands for the event in the lists, where
   * phones load its small copy, `thumb.webp`; without photos the figure opens
   * the page alone. The ones that neither the story nor the ledger use close
   * the story.
   */
  photos: readonly EventPagePhoto[]
  /** Stands for the event in the lists while it has no photos. */
  cover?: EventPrint
}

/**
 * What does not change with the language. Attendance and answers come from the
 * owner's Luma report of 2026-12-24, and the Supabase results from
 * https://supabase.com/builderday/city/san-salvador. An event without a
 * complete check-in never prints its attendance, unless the owner gives the
 * figure, as with the hackathon's 136.
 */
export const EVENT_PAGE_FACTS: Record<EventPageId, EventPageFacts> = {
  devday: {
    figure: "307",
    luma: ["evt-FMtRD1aVMzGSzu4"],
    city: "San Salvador",
    story: [{ text: "ñ" }, { text: "</>" }, { glyph: "screen" }],
    shares: [58, 57, 50, 36, 14, 3],
    topic: "capacitacion",
    photos: [
      {
        src: "/events/devday-exchange-san-salvador/01-speaker-stage.webp",
        width: 900,
        height: 1600,
        focus: [50, 75],
      },
    ],
  },
  buildathon: {
    figure: "24",
    luma: ["evt-XmZIbItnBtY9O4a"],
    endAt: "2026-07-05T15:00:00.000Z",
    city: "San Salvador",
    story: [2, { glyph: "chat" }, 1],
    shares: [64, 35, 1],
    topic: "capacitacion",
    photos: [
      {
        src: "/events/cursor-buildathon-san-salvador/01-opening-talk.webp",
        width: 1600,
        height: 1200,
        focus: [40, 50],
      },
      {
        src: "/events/cursor-buildathon-san-salvador/02-winner-board.webp",
        width: 1600,
        height: 1200,
      },
      {
        src: "/events/cursor-buildathon-san-salvador/03-team-pizza.webp",
        width: 1600,
        height: 900,
      },
      {
        src: "/events/cursor-buildathon-san-salvador/04-teams-ufg.webp",
        width: 1600,
        height: 900,
        focus: [50, 35],
      },
    ],
  },
  supabase: {
    figure: "62",
    luma: ["evt-pxC2QrjXhgvI1eR"],
    city: "San Salvador",
    story: [{ glyph: "tiles" }, { text: "463" }, { glyph: "trophy" }],
    ledger: {
      kind: "podium",
      links: [
        "https://supabase.com/builderday/city/san-salvador/p/clicker",
        "https://supabase.com/builderday/city/san-salvador/p/pasaporte-sv",
        "https://supabase.com/builderday/city/san-salvador/p/unstable-diffusion",
      ],
    },
    topic: "capacitacion",
    photos: [],
    cover: { glyph: "trophy" },
  },
  meetup: {
    figure: "132",
    luma: ["evt-8ZdDcJn1gBONJ64"],
    city: "San Salvador",
    story: [1, 3, 2],
    shares: [66, 24, 5, 4],
    topic: "capacitacion",
    photos: [
      {
        src: "/events/grok-bot-meetup-san-salvador/01-full-auditorium.webp",
        width: 1600,
        height: 1200,
        focus: [8, 50],
      },
      {
        src: "/events/grok-bot-meetup-san-salvador/02-stage-screen.webp",
        width: 1600,
        height: 1200,
      },
      {
        src: "/events/grok-bot-meetup-san-salvador/03-audience-laptop.webp",
        width: 1600,
        height: 1200,
      },
      {
        src: "/events/grok-bot-meetup-san-salvador/04-speakers-screen.webp",
        width: 1200,
        height: 1600,
      },
      {
        src: "/events/grok-bot-meetup-san-salvador/05-audience-selfie.webp",
        width: 1600,
        height: 900,
        focus: [50, 20],
      },
    ],
  },
  hackathon: {
    figure: "136",
    luma: ["evt-tkoz9MA8IzqktV7"],
    city: "Antiguo Cuscatlán",
    story: [4, 1, 2],
    shares: [55, 21, 10, 9, 3, 2],
    topic: "capacitacion",
    photos: [
      {
        src: "/events/cursor-hackathon-san-salvador/01-team-classroom.webp",
        width: 1600,
        height: 1067,
        focus: [58, 50],
      },
      {
        src: "/events/cursor-hackathon-san-salvador/02-mentors-laptop.webp",
        width: 1600,
        height: 1067,
      },
      {
        src: "/events/cursor-hackathon-san-salvador/03-demo-classroom.webp",
        width: 1600,
        height: 1067,
      },
      {
        src: "/events/cursor-hackathon-san-salvador/04-second-place.webp",
        width: 1600,
        height: 1067,
        focus: [50, 20],
      },
      {
        src: "/events/cursor-hackathon-san-salvador/05-code-laptop.webp",
        width: 1600,
        height: 1342,
      },
    ],
  },
  business: {
    figure: "103",
    luma: ["evt-lizXKHq2QcsP8nk"],
    city: "San Salvador",
    story: [{ glyph: "mic" }, 2, 1],
    ledger: {
      kind: "talks",
      prints: [
        { glyph: "chat" },
        { glyph: "bars" },
        { glyph: "eye" },
        { text: "$" },
        { glyph: "cup" },
        { glyph: "gem" },
      ],
    },
    shares: [53, 38, 33, 31, 21, 11],
    topic: "automatizacion",
    photos: [
      {
        src: "/events/grok-bot-para-negocios/01-talk-problem.webp",
        width: 1200,
        height: 1600,
        focus: [50, 10],
      },
      {
        src: "/events/grok-bot-para-negocios/02-attendees-selfie.webp",
        width: 1600,
        height: 900,
      },
      {
        src: "/events/grok-bot-para-negocios/03-talk-stage.webp",
        width: 900,
        height: 1600,
      },
    ],
  },
  cafe: {
    figure: "5",
    luma: [
      "evt-cAjdrv8h6HFlncj",
      "evt-2TtPcCMWYkO0q6z",
      "evt-xC3wmRYae2gbpUb",
      "evt-rDUEKIbExkb818x",
      "evt-OzaH1rOiHXybWqH",
    ],
    city: "San Salvador",
    story: [{ glyph: "laptop" }, { glyph: "mic" }, { glyph: "cup" }],
    ledger: {
      kind: "editions",
      photos: [2, 3, 1, 5, 4],
      links: [
        "https://luma.com/cursor-0zrl",
        "https://luma.com/kclz7ga6",
        "https://luma.com/avhefx6z",
        "https://luma.com/j7w847xv",
        "https://luma.com/4fg35sfb",
      ],
    },
    topic: "capacitacion",
    photos: [
      {
        src: "/events/cafe-cursor-san-salvador/01-tables-laptops.webp",
        width: 1600,
        height: 1200,
        focus: [60, 50],
      },
      {
        src: "/events/cafe-cursor-san-salvador/02-december-talk.webp",
        width: 1600,
        height: 1067,
      },
      {
        src: "/events/cafe-cursor-san-salvador/03-motivos-talk.webp",
        width: 1600,
        height: 900,
      },
      {
        src: "/events/cafe-cursor-san-salvador/04-coffice-cup.webp",
        width: 1600,
        height: 1067,
      },
      {
        src: "/events/cafe-cursor-san-salvador/05-first-edition.webp",
        width: 768,
        height: 1024,
      },
      {
        src: "/events/cafe-cursor-san-salvador/06-november-tables.webp",
        width: 1200,
        height: 1600,
      },
      {
        src: "/events/cafe-cursor-san-salvador/07-motivos-terrace.webp",
        width: 1600,
        height: 1067,
      },
      {
        src: "/events/cafe-cursor-san-salvador/08-stickers.webp",
        width: 1600,
        height: 1067,
      },
    ],
  },
}

/**
 * The words of every event page in one language. The event routes load them on
 * their own, so the rest of the site does not carry them.
 */
export async function loadEventPages(
  locale: Locale
): Promise<EventPagesContent> {
  if (locale === "en") {
    return (await import("./event-pages-en")).eventPagesEn
  }
  return (await import("./event-pages-es")).eventPagesEs
}
