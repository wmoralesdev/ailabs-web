import { cleanup, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { HomeCover } from "@/components/home/home-cover"
import { en } from "@/content/en"
import { es } from "@/content/es"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
  ScriptOnce: () => null,
}))

vi.mock("@/components/home/cover-motion", () => ({
  startCover: vi.fn(() => () => {}),
}))

const startLiquid = vi.hoisted(() => vi.fn(() => Promise.resolve()))
vi.mock("@/components/home/cover-liquid", () => ({ startLiquid }))

const MOUSE = "(hover: hover) and (pointer: fine)"
const CALM = "(prefers-reduced-motion: reduce)"
let queries: Array<string> = []

beforeEach(() => {
  queries = []
  startLiquid.mockClear()
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: queries.includes(query),
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("home cover", () => {
  it.each([
    ["es", es, "/events", "/agendar", "/en", "en"],
    ["en", en, "/en/events", "/en/agendar", "/", "es"],
  ] as const)(
    "says one headline, one line and one button in %s",
    (locale, content, events, booking, otherHome, otherLocale) => {
      const { hero } = content.home
      render(<HomeCover locale={locale} content={content} />)

      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
        hero.headline
      )
      expect(screen.getByText(hero.lead)).toBeInTheDocument()
      expect(
        screen.getByRole("link", { name: hero.primaryCta.label })
      ).toHaveAttribute("href", booking)

      const menu = within(
        screen.getByRole("navigation", {
          name: content.microcopy.primaryNavigation,
        })
      )
      const [services, eventsLink, language] = menu.getAllByRole("link")
      expect(services).toHaveTextContent(content.chrome.nav.services.label)
      expect(services).toHaveAttribute("href", "#services")
      expect(eventsLink).toHaveAttribute("href", events)
      expect(language).toHaveTextContent(content.microcopy.languageSwitch)
      expect(language).toHaveAttribute("href", otherHome)
      expect(language).toHaveAttribute("hreflang", otherLocale)
    }
  )

  it("keeps the logo flat and official, over art that waits for its script", () => {
    const { container } = render(<HomeCover locale="es" content={es} />)
    expect(screen.getByRole("img", { name: "Ai Labs" })).toHaveAttribute(
      "src",
      "/brand/ailabs-light.svg"
    )
    const videos = [...container.querySelectorAll("video")]
    expect(videos).toHaveLength(2)
    for (const video of videos) {
      expect(video).not.toHaveAttribute("src")
      expect(video.muted).toBe(true)
      expect(video).toHaveAttribute("playsinline")
      expect(video.closest("[aria-hidden]")).not.toBeNull()
      for (const file of ["wide", "wideAv1", "tall", "tallAv1"]) {
        expect(video.dataset[file]).toMatch(/\.mp4$/)
      }
    }
    expect(container.querySelector("picture img")).toHaveAttribute("alt", "")
  })

  it("brings the live liquid with a mouse, once the entrance has room", async () => {
    queries = [MOUSE]
    const { container, unmount } = render(
      <HomeCover locale="es" content={es} />
    )
    const art = container.querySelector(".cover-art")!
    expect(startLiquid).not.toHaveBeenCalled()
    art.dispatchEvent(new Event("room"))
    await vi.waitFor(() =>
      expect(startLiquid).toHaveBeenCalledWith(art, expect.any(AbortSignal))
    )
    const [, signal] = startLiquid.mock.calls[0] as unknown as [
      Element,
      AbortSignal,
    ]
    unmount()
    expect(signal.aborted).toBe(true)
  })

  it.each([["on a phone"], ["under reduced motion", MOUSE, CALM]])(
    "keeps the videos %s",
    async (_, ...matching) => {
      queries = matching
      const { container } = render(<HomeCover locale="es" content={es} />)
      container.querySelector(".cover-art")!.dispatchEvent(new Event("room"))
      await new Promise((done) => setTimeout(done, 20))
      expect(startLiquid).not.toHaveBeenCalled()
    }
  )

  it("leaves the lens the script drew when React renders again", () => {
    const { container, rerender } = render(
      <HomeCover locale="es" content={es} />
    )
    const lens = container.querySelector(".cover-lens")!
    lens.innerHTML = "<filter></filter>"
    rerender(<HomeCover locale="es" content={{ ...es }} />)
    expect(container.querySelector(".cover-lens")).toBe(lens)
    expect(lens.childElementCount).toBe(1)
  })
})
