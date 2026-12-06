import { useCallback, useEffect, useRef, useState } from "react"
import type { ComponentType } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  PauseIcon,
  PlayIcon,
  Share01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { useReducedMotion } from "./canvas"
import { wrappedCopy as copy } from "./copy"
import type { WrappedData } from "./data"

export type StoryProps = { data: WrappedData }
export type Story = { id: string; Component: ComponentType<StoryProps> }

/** How long a story stays before the next one opens. */
const STORY_MS = 8000
/** A press longer than this pauses instead of turning the page. */
const HOLD_MS = 220

/**
 * The `/wrapped` stage: a 9:16 frame (full screen on phones, centred on
 * wider screens) that plays the stories with Wrapped-style controls. Tap
 * the right side for the next story and the left for the previous one,
 * hold to pause, or use the arrow keys and space. Under reduced motion
 * nothing advances on its own. `focus` opens a story by id.
 */
export function WrappedStage({
  stories,
  data,
  focus,
}: {
  stories: ReadonlyArray<Story>
  data: WrappedData
  focus?: string
}) {
  return (
    <div className="fixed inset-0 grid place-items-center bg-[#050409]">
      <Player stories={stories} data={data} focus={focus} />
    </div>
  )
}

function Player({
  stories,
  data,
  focus,
}: {
  stories: ReadonlyArray<Story>
  data: WrappedData
  focus?: string
}) {
  const reduced = useReducedMotion()
  const last = stories.length - 1
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      stories.findIndex((s) => s.id === focus)
    )
  )
  const [paused, setPaused] = useState(false)
  const [copied, setCopied] = useState(false)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const holding = useRef(false)
  const held = useRef(false)
  const holdTimer = useRef(0)
  const fillRef = useRef<HTMLSpanElement>(null)
  const story = stories[index]

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta))),
    [last]
  )

  // One clock per story: it fills the bar and opens the next story.
  useEffect(() => {
    const fill = fillRef.current
    if (reduced) {
      if (fill) fill.style.transform = "scaleX(1)"
      return
    }
    let raf = 0
    let prev = performance.now()
    let elapsed = 0
    const tick = (now: number) => {
      const dt = now - prev
      prev = now
      if (!pausedRef.current && !holding.current && !document.hidden) {
        elapsed += dt
      }
      const k = Math.min(1, elapsed / STORY_MS)
      if (fill) fill.style.transform = `scaleX(${k})`
      if (k >= 1) {
        if (index < last) setIndex(index + 1)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [index, last, reduced])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "ArrowRight") go(1)
      else if (e.key === "ArrowLeft") go(-1)
      else if (e.key === " " && !(e.target as Element).closest("button, a")) {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go])

  const press = () => {
    held.current = false
    window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      holding.current = true
      held.current = true
    }, HOLD_MS)
  }
  const release = () => {
    window.clearTimeout(holdTimer.current)
    holding.current = false
  }
  const turn = (delta: number) => {
    if (held.current) {
      held.current = false
      return
    }
    go(delta)
  }

  const share = async () => {
    const url = window.location.href
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: copy.title, url })
      } catch {
        // Closing the share sheet is not an error worth showing.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // No clipboard access: nothing to confirm.
    }
  }

  const Current = story.Component

  return (
    <section
      data-wrapped-frame
      aria-roledescription="carrusel"
      aria-label={copy.frame}
      className="[container-type:size] relative h-dvh w-screen touch-manipulation overflow-hidden bg-black select-none min-[600px]:aspect-[9/16] min-[600px]:h-[min(100dvh-48px,880px)] min-[600px]:w-auto min-[600px]:rounded-[32px] min-[600px]:shadow-[0_30px_120px_-20px_rgb(0_0_0/0.7)]"
    >
      <div
        key={story.id}
        role="group"
        aria-roledescription="historia"
        aria-label={copy.story(index + 1, stories.length)}
        className="absolute inset-0"
      >
        <Current data={data} />
      </div>

      {/* A soft shade under the controls keeps them legible over bright waves. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[26cqw] bg-gradient-to-b from-black/60 to-transparent"
      />

      {/* Tap zones: the left third goes back, the rest goes on. */}
      <button
        type="button"
        aria-label={copy.prev}
        disabled={index === 0}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onClick={() => turn(-1)}
        className="absolute inset-y-0 left-0 z-10 w-[30%] cursor-w-resize outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset disabled:cursor-default"
      />
      <button
        type="button"
        aria-label={copy.next}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onClick={() => turn(1)}
        className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-e-resize outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[5cqw] pt-[3.2cqw] text-white">
        <div aria-hidden="true" className="flex gap-[1.2cqw]">
          {stories.map((s, i) => (
            <span
              key={s.id}
              className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25"
            >
              <span
                ref={i === index ? fillRef : undefined}
                className="block h-full origin-left rounded-full bg-white"
                style={{ transform: `scaleX(${i < index ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>
        <div className="mt-[3.4cqw] flex items-center justify-between gap-3">
          <img
            src="/brand/ailabs-light.svg"
            alt="Ai Labs"
            className="h-[5.4cqw] max-h-6 w-auto"
          />
          <div className="pointer-events-auto relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? copy.play : copy.pause}
              className="grid size-10 place-items-center rounded-full bg-black/35 ring-1 ring-white/15 backdrop-blur-md transition-transform outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"
            >
              <HugeiconsIcon
                icon={paused ? PlayIcon : PauseIcon}
                size={18}
                strokeWidth={2}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-[5cqw] pb-[5cqw]">
        <button
          type="button"
          onClick={() => void share()}
          className="pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#16131f] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
        >
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Share01Icon}
            size={18}
            strokeWidth={2}
          />
          <span aria-live="polite">{copied ? copy.copied : copy.share}</span>
        </button>
      </div>
    </section>
  )
}
