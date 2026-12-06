import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ComponentType, ReactNode } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  PauseIcon,
  PlayIcon,
  Share01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import type { Locale, WrappedContent } from "@/content/types"

import { useReducedMotion } from "./canvas"
import { fill, formats } from "./data"
import type { Formats, WrappedData } from "./data"

export type StoryProps = {
  data: WrappedData
  copy: WrappedContent
  f: Formats
}
export type Story = {
  id: string
  Component: ComponentType<StoryProps>
  /** Whether this person's year has enough for the story; shown if absent. */
  when?: (data: WrappedData) => boolean
  /** The story as an image to share, instead of the link. */
  image?: (props: StoryProps) => Promise<Blob>
}

/** How long a story stays before the next one opens. */
const STORY_MS = 8000
/** A press longer than this pauses instead of turning the page. */
const HOLD_MS = 220
/** How far a finger travels sideways, in pixels, before it turns the page. */
const SWIPE_PX = 48

/**
 * The 9:16 frame the stories and the screens before them share: full
 * screen on phones, a centred card on wider screens.
 */
export function StoryFrame({
  label,
  carousel = false,
  children,
}: {
  label: string
  carousel?: boolean
  children: ReactNode
}) {
  return (
    <div className="fixed inset-0 grid place-items-center bg-[#050409]">
      <section
        data-wrapped-frame
        aria-roledescription={carousel ? "carrusel" : undefined}
        aria-label={label}
        className="[container-type:size] relative h-dvh w-screen [touch-action:pan-y_pinch-zoom] overflow-hidden bg-black select-none min-[600px]:aspect-[9/16] min-[600px]:h-[min(100dvh-48px,880px)] min-[600px]:w-auto min-[600px]:rounded-[32px] min-[600px]:shadow-[0_30px_120px_-20px_rgb(0_0_0/0.7)]"
      >
        {children}
      </section>
    </div>
  )
}

/** The lockup in the frame's top corner, as every story shows it. */
export function FrameLockup() {
  return (
    <img
      src="/brand/ailabs-light.svg"
      alt="Ai Labs"
      className="h-[5.4cqw] max-h-6 w-auto"
    />
  )
}

/**
 * The `/wrapped` stage: plays the stories this person's year has enough
 * for, with Wrapped-style controls. Tap the right side for the next story
 * and the left for the previous one, swipe either way, hold to pause, or
 * use the arrow keys and space. Under reduced motion nothing advances on its own. `focus`
 * opens a story by id.
 */
export function WrappedStage({
  stories,
  data,
  copy,
  locale,
  focus,
}: {
  stories: ReadonlyArray<Story>
  data: WrappedData
  copy: WrappedContent
  locale: Locale
  focus?: string
}) {
  const shown = useMemo(
    () => stories.filter((s) => s.when?.(data) ?? true),
    [stories, data]
  )
  const props = useMemo(
    () => ({ data, copy, f: formats(locale) }),
    [data, copy, locale]
  )
  return (
    <StoryFrame label={fill(copy.frame, { year: data.year })} carousel>
      <Player stories={shown} props={props} focus={focus} />
    </StoryFrame>
  )
}

function Player({
  stories,
  props,
  focus,
}: {
  stories: ReadonlyArray<Story>
  props: StoryProps
  focus?: string
}) {
  const { copy, data } = props
  const reduced = useReducedMotion()
  const last = stories.length - 1
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      stories.findIndex((s) => s.id === focus)
    )
  )
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState<"copied" | "saved" | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const holding = useRef(false)
  const held = useRef(false)
  const holdTimer = useRef(0)
  const fillRef = useRef<HTMLSpanElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const swiped = useRef(false)
  const story = stories[index]

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta))),
    [last]
  )

  // One clock per story: it fills the bar and opens the next story.
  useEffect(() => {
    const bar = fillRef.current
    if (reduced) {
      if (bar) bar.style.transform = "scaleX(1)"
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
      if (bar) bar.style.transform = `scaleX(${k})`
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

  // A sideways swipe anywhere on the frame turns the page, like a feed;
  // the tap that would follow it is ignored.
  useEffect(() => {
    const frame = groupRef.current?.closest<HTMLElement>("[data-wrapped-frame]")
    if (!frame) return
    let start: { x: number; y: number } | null = null
    const down = (e: PointerEvent) => {
      start = { x: e.clientX, y: e.clientY }
      swiped.current = false
    }
    const up = (e: PointerEvent) => {
      if (!start) return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      start = null
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.3) {
        swiped.current = true
        go(dx < 0 ? 1 : -1)
      }
    }
    const cancel = () => {
      start = null
    }
    frame.addEventListener("pointerdown", down)
    frame.addEventListener("pointerup", up)
    frame.addEventListener("pointercancel", cancel)
    return () => {
      frame.removeEventListener("pointerdown", down)
      frame.removeEventListener("pointerup", up)
      frame.removeEventListener("pointercancel", cancel)
    }
  }, [go])

  // A story shared as an image renders it as soon as it opens, so the
  // share sheet opens on the tap itself (some browsers allow nothing else).
  const [image, setImage] = useState<{ id: string; blob: Blob } | null>(null)
  useEffect(() => {
    if (!story.image) return
    let alive = true
    story.image(props).then(
      (blob) => {
        if (alive) setImage({ id: story.id, blob })
      },
      () => undefined
    )
    return () => {
      alive = false
    }
  }, [story, props])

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
    if (swiped.current) {
      swiped.current = false
      return
    }
    if (held.current) {
      held.current = false
      return
    }
    go(delta)
  }

  const flash = (what: "copied" | "saved") => {
    setDone(what)
    window.setTimeout(() => setDone(null), 1800)
  }

  const shareImage = async (render: NonNullable<Story["image"]>) => {
    const blob =
      image?.id === story.id
        ? image.blob
        : await render(props).catch(() => null)
    if (!blob) return
    const name = fill(copy.summary.file, { year: data.year })
    const file = new File([blob], name, { type: "image/png" })
    if (
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({ files: [file] })
      } catch {
        // Closing the share sheet is not an error worth showing.
      }
      return
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = name
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    flash("saved")
  }

  const shareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}`
    const text = fill(copy.shareText, { year: data.year })
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: text, text, url })
      } catch {
        // Closing the share sheet is not an error worth showing.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      flash("copied")
    } catch {
      // No clipboard access: nothing to confirm.
    }
  }

  const share = () =>
    story.image ? void shareImage(story.image) : void shareLink()

  const Current = story.Component

  return (
    <>
      <div
        key={story.id}
        ref={groupRef}
        role="group"
        aria-roledescription="historia"
        aria-label={fill(copy.storyOf, {
          current: index + 1,
          total: stories.length,
        })}
        className="absolute inset-0"
      >
        <Current {...props} />
      </div>

      {/* A soft shade under the controls keeps them legible over bright waves. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[26cqw] bg-gradient-to-b from-black/60 to-transparent"
      />

      {/* Tap zones: the left third goes back, the rest goes on. */}
      <button
        type="button"
        aria-label={copy.previous}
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
        disabled={index === last}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onClick={() => turn(1)}
        className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-e-resize outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset disabled:cursor-default"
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
          <FrameLockup />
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
          onClick={share}
          className="pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#16131f] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
        >
          <HugeiconsIcon
            icon={done ? Tick02Icon : Share01Icon}
            size={18}
            strokeWidth={2}
          />
          <span aria-live="polite">
            {done === "copied"
              ? copy.copied
              : done === "saved"
                ? copy.saved
                : story.image
                  ? copy.shareImage
                  : copy.share}
          </span>
        </button>
      </div>
    </>
  )
}
