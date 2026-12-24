import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { EventHighlights } from "@/components/events/event-highlights"
import { eventPagesEs } from "@/content/event-pages-es"
import { EVENT_PAGE_IDS } from "@/lib/event-pages"

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, ...props }: { to: string }) => <a href={to} {...props} />,
}))

afterEach(cleanup)

const items = EVENT_PAGE_IDS.map((id) => {
  const { name, line, unit } = eventPagesEs.pages[id]
  return { id, name, line, unit }
})

function renderList() {
  const { container } = render(
    <EventHighlights locale="es" title="Eventos" items={items} />
  )
  const photos = () => [
    ...container.querySelectorAll<HTMLImageElement>("ul + [aria-hidden] img"),
  ]
  return {
    row: (name: RegExp) => screen.getByRole("link", { name }),
    /** The photos asked for so far, each by the folder of its event. */
    asked: () => photos().map(folder),
    /** The ones on screen: none while a print stands there. */
    shown: () =>
      photos()
        .filter((p) => !p.closest(".invisible"))
        .map(folder),
    arrive: (name: string) =>
      fireEvent.load(photos().find((p) => folder(p) === name) as HTMLElement),
  }
}

function folder(photo: HTMLImageElement) {
  return photo.getAttribute("src")?.split("/").at(-2)
}

const DEVDAY = "devday-exchange-san-salvador"
const HACKATHON = "cursor-hackathon-san-salvador"
const CAFE = "cafe-cursor-san-salvador"

describe("the photo beside the list of the biggest events", () => {
  it("changes when the one of the row pointed at has loaded", () => {
    const list = renderList()
    expect(list.shown()).toEqual([DEVDAY])

    fireEvent.pointerEnter(list.row(/Hackathon/))
    expect(list.shown()).toEqual([DEVDAY])
    list.arrive(HACKATHON)
    expect(list.shown()).toEqual([HACKATHON])

    fireEvent.focus(list.row(/Café Cursor/))
    expect(list.shown()).toEqual([HACKATHON])
    list.arrive(CAFE)
    expect(list.shown()).toEqual([CAFE])

    // One that is already here goes up at once, and so does a print.
    fireEvent.pointerEnter(list.row(/DevDay/))
    expect(list.shown()).toEqual([DEVDAY])
    fireEvent.pointerEnter(list.row(/Supabase/))
    expect(list.shown()).toEqual([])
  })

  it("asks for the other photos after the first one pointed at", () => {
    const list = renderList()
    list.arrive(DEVDAY)
    expect(list.asked()).toEqual([DEVDAY])

    fireEvent.pointerEnter(list.row(/Hackathon/))
    expect(list.asked()).toHaveLength(2)
    list.arrive(HACKATHON)
    expect(list.asked()).toHaveLength(6)
  })
})
