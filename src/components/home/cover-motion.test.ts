import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { startCover } from "@/components/home/cover-motion"

type Watch = (entries: Array<{ isIntersecting: boolean }>) => void

let watch: Watch = () => {}
let queries: Record<string, boolean> = {}
const play = vi.fn(() => Promise.resolve())
const pause = vi.fn()

function cover() {
  document.body.innerHTML = `
    <section class="cover" data-cover="in">
      <div class="cover-art">
        <video class="cover-loop" data-wide="loop.mp4" data-tall="loop-tall.mp4"></video>
        <video class="cover-entrance" data-wide="in.mp4" data-tall="in-tall.mp4"></video>
      </div>
      <div class="cover-glass"></div>
      <svg class="cover-lens"></svg>
    </section>`
  return document.querySelector<HTMLElement>(".cover")!
}

const video = (name: string) =>
  document.querySelector<HTMLVideoElement>(`.cover-${name}`)!

/** What the server prints in the page, run the way the browser does. */
function runInline(root: HTMLElement): () => void {
  return new Function("root", `return (${startCover.toString()})(root)`)(root)
}

beforeEach(() => {
  queries = {}
  play.mockClear()
  pause.mockClear()
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: queries[query] ?? false,
    addEventListener: vi.fn(),
  }))
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: Watch) {
        watch = callback
      }
      observe() {}
      disconnect() {}
    }
  )
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play)
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause)
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ""
})

describe("cover motion", () => {
  it("runs from its own source, as the page prints it", async () => {
    const root = cover()
    runInline(root)
    await vi.waitFor(() => expect(play).toHaveBeenCalled())
    expect(video("entrance").getAttribute("src")).toBe("in.mp4")
  })

  it("asks for the loop once the entrance has what it needs", async () => {
    startCover(cover())
    const entrance = video("entrance")
    await vi.waitFor(() => expect(entrance.hasAttribute("src")).toBe(true))
    let end = 1.4
    Object.defineProperty(entrance, "buffered", {
      get: () => ({ length: 1, end: () => end }),
    })
    play.mockClear()
    entrance.dispatchEvent(new Event("playing"))
    expect(video("loop").hasAttribute("src")).toBe(false)
    end = 3.3
    await vi.waitFor(() =>
      expect(video("loop").getAttribute("src")).toBe("loop.mp4")
    )
    expect(play).not.toHaveBeenCalled()
  })

  it("starts the loop at the join even if it was never asked for", async () => {
    startCover(cover())
    const entrance = video("entrance")
    await vi.waitFor(() => expect(entrance.hasAttribute("src")).toBe(true))
    Object.defineProperty(entrance, "currentTime", { value: 3.2 })
    play.mockClear()
    entrance.dispatchEvent(new Event("playing"))
    expect(video("loop").getAttribute("src")).toBe("loop.mp4")
    expect(play).toHaveBeenCalledOnce()
  })

  it("starts once: React gets the cleanup of the cover already running", () => {
    const root = cover()
    const stop = runInline(root)
    expect(startCover(root)).toBe(stop)
  })

  it("lets the videos go once the live liquid is over them", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    const room = vi.fn()
    const root = cover()
    const art = root.querySelector<HTMLElement>(".cover-art")!
    art.addEventListener("room", room)
    startCover(root)
    const entrance = video("entrance")
    await vi.waitFor(() => expect(entrance.hasAttribute("src")).toBe(true))
    expect(room).not.toHaveBeenCalled()
    Object.defineProperty(entrance, "currentTime", { value: 3.2 })
    entrance.dispatchEvent(new Event("playing"))
    expect(room).toHaveBeenCalledOnce()

    art.dataset.liquid = ""
    art.dispatchEvent(new Event("liquid"))
    expect(video("loop").hasAttribute("src")).toBe(true)
    vi.advanceTimersByTime(900)
    expect(video("loop").hasAttribute("src")).toBe(false)
    expect(entrance.hasAttribute("src")).toBe(false)

    // It could not keep up: the loop comes back.
    delete art.dataset.liquid
    art.dispatchEvent(new Event("liquid"))
    expect(video("loop").getAttribute("src")).toBe("loop.mp4")
    vi.useRealTimers()
  })

  it("takes the tall videos on a phone", async () => {
    queries["(max-aspect-ratio: 3/4)"] = true
    startCover(cover())
    await vi.waitFor(() =>
      expect(video("entrance").getAttribute("src")).toBe("in-tall.mp4")
    )
  })

  it("asks for no video under reduced motion and leaves the still", () => {
    queries["(prefers-reduced-motion: reduce)"] = true
    const root = cover()
    startCover(root)
    expect(play).not.toHaveBeenCalled()
    expect(video("loop").hasAttribute("src")).toBe(false)
    expect(root.querySelector(".cover-art")).toHaveAttribute("data-still")
  })

  it("lets the header in and rests once the cover has left the screen", () => {
    const root = cover()
    startCover(root)
    watch([{ isIntersecting: false }])
    expect(root.dataset.cover).toBe("past")
    expect(pause).toHaveBeenCalled()
    watch([{ isIntersecting: true }])
    expect(root.dataset.cover).toBe("in")
  })

  it("does not leave the loop running when it starts off screen", () => {
    const root = cover()
    startCover(root)
    watch([{ isIntersecting: false }])
    pause.mockClear()
    video("loop").dispatchEvent(new Event("playing"))
    expect(pause).toHaveBeenCalledOnce()
    play.mockClear()
    watch([{ isIntersecting: true }])
    expect(play).toHaveBeenCalledOnce()
  })

  it("forgets the entrance when it takes too long, and plays the loop", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    const root = cover()
    startCover(root)
    const entrance = video("entrance")
    await vi.waitFor(() => expect(entrance.hasAttribute("src")).toBe(true))
    play.mockClear()
    vi.advanceTimersByTime(3000)
    expect(entrance.hasAttribute("src")).toBe(false)
    expect(play).toHaveBeenCalledOnce()
    entrance.dispatchEvent(new Event("playing"))
    expect(entrance.hasAttribute("data-on")).toBe(false)
    vi.useRealTimers()
  })

  it("lets the videos go only when the cover has left the page", async () => {
    const root = cover()
    const entrance = video("entrance")
    const stop = startCover(root)
    await vi.waitFor(() => expect(entrance.hasAttribute("src")).toBe(true))
    stop()
    expect(entrance.hasAttribute("src")).toBe(true)
    root.remove()
    stop()
    expect(entrance.hasAttribute("src")).toBe(false)
  })
})
