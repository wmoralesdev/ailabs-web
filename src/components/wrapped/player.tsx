import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ComponentType, MouseEvent, ReactNode } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Download04Icon,
  Link01Icon,
  Linkedin02Icon,
  NewTwitterIcon,
  Tick02Icon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons"

import type { Locale, WrappedContent } from "@/content/types"
import { SITE_URL } from "@/lib/seo"

import { beatUnlocked, pauseBeat, playBeat, unlockBeat } from "./beat"
import { fill, formats } from "./data"
import type { Formats, WrappedData } from "./data"
import { shownStories } from "./images"
import type { StoryImages } from "./images"
import type { StillOf } from "./story-stills"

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
  /** The story set still, as the image it downloads as; none, no download. */
  still?: StillOf
}

/** How far a finger travels sideways, in pixels, before it turns the page. */
const SWIPE_PX = 48
/** The page the share buttons pass on, in either language. */
const SHARE_URL = `${SITE_URL}/wrapped`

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
 * for, with Wrapped-style controls. Nothing turns on its own: tap or click
 * the right side for the next story and the left for the previous one,
 * swipe either way, or use the arrow keys. `focus` opens a story by id.
 * `images` are the stories' images, rendered ahead (see `useStoryImages`),
 * so the download button saves one at once.
 */
export function WrappedStage({
  stories,
  data,
  copy,
  locale,
  focus,
  images,
}: {
  stories: ReadonlyArray<Story>
  data: WrappedData
  copy: WrappedContent
  locale: Locale
  focus?: string
  images: StoryImages | null
}) {
  const shown = useMemo(() => shownStories(stories, data), [stories, data])
  const props = useMemo(
    () => ({ data, copy, f: formats(locale) }),
    [data, copy, locale]
  )
  return (
    <StoryFrame label={fill(copy.frame, { year: data.year })} carousel>
      <Player stories={shown} props={props} focus={focus} images={images} />
    </StoryFrame>
  )
}

/** The round share buttons beside the download one. */
const ROUND =
  "pointer-events-auto grid size-[min(11.5cqw,48px)] shrink-0 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/20 backdrop-blur-md transition-transform outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"

function Player({
  stories,
  props,
  focus,
  images,
}: {
  stories: ReadonlyArray<Story>
  props: StoryProps
  focus?: string
  images: StoryImages | null
}) {
  const { copy, data } = props
  const last = stories.length - 1
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      stories.findIndex((s) => s.id === focus)
    )
  )
  /** The story whose image was just saved, to confirm it on its button. */
  const [saved, setSaved] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  // The beat plays when the tap that opened the stories allowed it, and
  // stops with the sound button or while the tab is away.
  const [sound, setSound] = useState(beatUnlocked)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])
  useEffect(() => {
    if (sound && !hidden) playBeat()
    else pauseBeat()
  }, [sound, hidden])
  useEffect(() => pauseBeat, [])
  const toggleSound = () => {
    if (!sound) unlockBeat()
    setSound(!sound)
  }
  const groupRef = useRef<HTMLDivElement>(null)
  const swiped = useRef(false)
  const story = stories[index]

  const go = useCallback(
    (delta: number) => setIndex((i) => Math.max(0, Math.min(last, i + delta))),
    [last]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "ArrowRight") go(1)
      else if (e.key === "ArrowLeft") go(-1)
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

  // A click must not leave focus on what it pressed: the arrow keys would
  // then show its ring. Keyboard users still reach every control with Tab.
  const keepFocus = (e: MouseEvent) => e.preventDefault()

  const turn = (delta: number) => {
    if (swiped.current) {
      swiped.current = false
      return
    }
    go(delta)
  }

  // The image is usually rendered by now, so the download starts on the
  // tap itself; otherwise it waits for its turn. Phones save it to their
  // files, like any download.
  const download = async () => {
    if (!images) return
    const url = images.ready(story.id) ?? (await images.get(story.id))
    if (!url) return
    const link = document.createElement("a")
    link.href = url
    link.download = fill(copy.file, { year: data.year, n: index + 1 })
    link.click()
    const id = story.id
    setSaved(id)
    window.setTimeout(() => setSaved((s) => (s === id ? null : s)), 1800)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(SHARE_URL).then(
      () => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      },
      () => undefined
    )
  }

  const shareText = fill(copy.shareText, { year: data.year })
  const toX = `https://x.com/intent/post?${new URLSearchParams({ text: shareText, url: SHARE_URL })}`
  const toLinkedIn = `https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url: SHARE_URL })}`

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

      {/* Tap zones: the left third goes back, the rest goes on. They stay out
          of the tab order and never take focus, so the arrow keys turn the
          page without leaving an outline on half the frame; screen readers
          still reach them by their labels. */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.previous}
        disabled={index === 0}
        onMouseDown={keepFocus}
        onClick={() => turn(-1)}
        className="absolute inset-y-0 left-0 z-10 w-[30%] cursor-w-resize outline-none disabled:cursor-default"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={copy.next}
        disabled={index === last}
        onMouseDown={keepFocus}
        onClick={() => turn(1)}
        className="absolute inset-y-0 right-0 z-10 w-[70%] cursor-e-resize outline-none disabled:cursor-default"
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[5cqw] pt-[3.2cqw] text-white">
        <div aria-hidden="true" className="flex gap-[1.2cqw]">
          {stories.map((s, i) => (
            <span
              key={s.id}
              className={`h-[3px] flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${i <= index ? "bg-white" : "bg-white/25"}`}
            />
          ))}
        </div>
        <div className="mt-[3.4cqw] flex items-center justify-between gap-3">
          <FrameLockup />
          <button
            type="button"
            onClick={toggleSound}
            onMouseDown={keepFocus}
            aria-label={sound ? copy.soundOff : copy.soundOn}
            className="pointer-events-auto grid size-10 place-items-center rounded-full bg-black/35 ring-1 ring-white/15 backdrop-blur-md transition-transform outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95"
          >
            <HugeiconsIcon
              icon={sound ? VolumeHighIcon : VolumeOffIcon}
              size={18}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-[min(2cqw,10px)] px-[4cqw] pb-[5cqw]">
        {story.still && images ? (
          <button
            type="button"
            onClick={() => void download()}
            onMouseDown={keepFocus}
            className="pointer-events-auto inline-flex h-[min(11.5cqw,48px)] shrink-0 items-center gap-2 rounded-full bg-white px-[min(5cqw,24px)] text-[15px] font-semibold text-[#16131f] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
          >
            <HugeiconsIcon
              icon={saved === story.id ? Tick02Icon : Download04Icon}
              size={18}
              strokeWidth={2}
            />
            <span aria-live="polite">
              {saved === story.id ? copy.saved : copy.download}
            </span>
          </button>
        ) : null}
        <a
          href={toX}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={copy.shareX}
          onMouseDown={keepFocus}
          className={ROUND}
        >
          <HugeiconsIcon icon={NewTwitterIcon} size={19} strokeWidth={2} />
        </a>
        <a
          href={toLinkedIn}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={copy.shareLinkedIn}
          onMouseDown={keepFocus}
          className={ROUND}
        >
          <HugeiconsIcon icon={Linkedin02Icon} size={19} strokeWidth={2} />
        </a>
        <button
          type="button"
          onClick={copyLink}
          onMouseDown={keepFocus}
          aria-label={copied ? copy.copied : copy.copyLink}
          className={ROUND}
        >
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Link01Icon}
            size={19}
            strokeWidth={2}
          />
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? copy.copied : ""}
        </span>
      </div>
    </>
  )
}
