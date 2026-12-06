import { useEffect, useState } from "react"

import type { Locale, WrappedContent } from "@/content/types"

import { formats } from "./data"
import type { WrappedData } from "./data"
import type { Story, StoryProps } from "./player"
import { loadStillAssets, renderStill } from "./still"

/**
 * Every story's image, rendered as soon as the year arrives (behind the
 * intro, while the visitor reads it) so a download is a single tap. They
 * render one at a time, in story order, whenever the browser is idle.
 */
export type StoryImages = {
  /** The image's object URL, if it is ready. */
  ready: (id: string) => string | undefined
  /** The image's object URL once it is; undefined when the story has none. */
  get: (id: string) => Promise<string | undefined>
}

/** The stories this person's year has enough for. */
export const shownStories = (
  stories: ReadonlyArray<Story>,
  data: WrappedData
) => stories.filter((s) => s.when?.(data) ?? true)

const idle = () =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window)
      window.requestIdleCallback(() => resolve(), { timeout: 400 })
    else setTimeout(resolve, 30)
  })

function storyImages(
  stories: ReadonlyArray<Story>,
  props: StoryProps
): StoryImages & { dispose: () => void } {
  const urls = new Map<string, string>()
  const jobs = new Map<string, Promise<string | undefined>>()
  let alive = true
  // A function, so the check after each wait reads the flag as it is then.
  const stopped = () => !alive
  const assets = loadStillAssets()
  let queue: Promise<unknown> = assets
  for (const story of stories) {
    const still = story.still
    if (!still) continue
    const job = queue
      .then(idle)
      .then(async () => {
        if (stopped()) return undefined
        const a = await assets
        const set = still(props, a)
        if (!set) return undefined
        const blob = await renderStill(set, a)
        if (stopped()) return undefined
        const url = URL.createObjectURL(blob)
        urls.set(story.id, url)
        return url
      })
      .catch(() => undefined)
    jobs.set(story.id, job)
    queue = job
  }
  return {
    ready: (id) => urls.get(id),
    get: (id) => jobs.get(id) ?? Promise.resolve(undefined),
    dispose: () => {
      alive = false
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    },
  }
}

/**
 * Starts rendering the images of `data`'s stories as soon as there is a
 * year, and lets them go when it changes or the page closes.
 */
export function useStoryImages(
  stories: ReadonlyArray<Story>,
  data: WrappedData | null,
  copy: WrappedContent,
  locale: Locale
): StoryImages | null {
  const [images, setImages] = useState<StoryImages | null>(null)
  useEffect(() => {
    if (!data) return
    const made = storyImages(shownStories(stories, data), {
      data,
      copy,
      f: formats(locale),
    })
    setImages(made)
    return () => {
      made.dispose()
      setImages(null)
    }
  }, [stories, data, copy, locale])
  return images
}
