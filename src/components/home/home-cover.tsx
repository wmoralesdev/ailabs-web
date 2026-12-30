import { Fragment, useEffect, useRef } from "react"
import type { CSSProperties } from "react"
import { Calendar03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Link, ScriptOnce } from "@tanstack/react-router"

import { CoverArt } from "@/components/home/cover-art"
import { CoverMenu } from "@/components/home/cover-menu"
import { startCover } from "@/components/home/cover-motion"
import type { Locale, SiteContent } from "@/content"
import { alternatePath, localizedPath } from "@/lib/locale-path"

import "./home-cover.css"

/** The place in the entrance, for the delays of `home-cover.css`. */
const step = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * With a mouse, brings the live liquid that answers it. The videos go first:
 * it waits until they have what the entrance needs. If it
 * does not load or does not run well, the videos stay.
 */
function followPointer(cover: HTMLElement) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean }
  }
  if (
    connection?.saveData ||
    !matchMedia("(hover: hover) and (pointer: fine)").matches ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return
  }
  const art = cover.querySelector<HTMLElement>(".cover-art")!
  const end = new AbortController()
  const { signal } = end
  const bring = () => {
    if (signal.aborted) return
    import("@/components/home/cover-liquid")
      .then(({ startLiquid }) =>
        signal.aborted ? undefined : startLiquid(art, signal)
      )
      .catch(() => {})
  }
  // `startCover` asks for the loop at that moment, and says so.
  if (art.querySelector(".cover-loop")?.hasAttribute("src")) bring()
  else art.addEventListener("room", bring, { once: true, signal })
  return () => end.abort()
}

/**
 * Whoever scrolls before the booking button has come in sees it come in at
 * once: its entrance skips the wait and plays from the start. Every part of
 * it gets the same start, so the circle, the icon and the words open together.
 */
function hurryCta(cover: HTMLElement) {
  const cta = cover.querySelector(".cover-cta")
  if (!cta) return
  const hurry = () => {
    const animations = cta.getAnimations({ subtree: true })
    const clock = document.timeline.currentTime
    if (animations.length === 0 || typeof clock !== "number") return
    const start = Math.min(
      ...animations.map((animation) => {
        const delay = animation.effect?.getTiming().delay
        return typeof delay === "number" ? delay : 0
      })
    )
    const now = Math.max(
      ...animations.map((animation) =>
        typeof animation.currentTime === "number" ? animation.currentTime : 0
      )
    )
    if (now >= start) return
    for (const animation of animations) animation.startTime = clock - start
  }
  addEventListener("scroll", hurry, { once: true, passive: true })
  return () => removeEventListener("scroll", hurry)
}

type HomeCoverProps = {
  locale: Locale
  content: SiteContent
}

/**
 * The home's first screen: the flat logo over liquid art that pours in and
 * then never stops (and answers the mouse), a glass menu, one headline, one line and the booking
 * button, which opens from a calendar in the middle right after the words. It brings its own menu, so the site's header stays away until the
 * cover has left the screen (`data-cover`, read by `home-cover.css`).
 */
function HomeCover({ locale, content }: HomeCoverProps) {
  const root = useRef<HTMLElement>(null)
  // On the first load the script below already started it.
  useEffect(() => (root.current ? startCover(root.current) : undefined), [])
  useEffect(() => (root.current ? followPointer(root.current) : undefined), [])
  useEffect(() => (root.current ? hurryCta(root.current) : undefined), [])

  const { hero } = content.home
  const alternate = alternatePath(localizedPath(locale))

  return (
    <section
      ref={root}
      aria-labelledby="cover-title"
      data-cover="in"
      className="cover"
      suppressHydrationWarning
    >
      <div className="cover-panel">
        <CoverArt />

        <CoverMenu
          locale={locale}
          content={content}
          servicesHref="#services"
          languageHref={alternate.path}
          languageLocale={alternate.locale}
        />

        <div className="cover-words">
          <div>
            <img
              className="cover-logo"
              src="/brand/ailabs-light.svg"
              alt="Ai Labs"
              width={1284}
              height={324}
            />
            <h1 id="cover-title">
              {hero.headline.split(" ").map((word, index) => (
                <Fragment key={`${index}-${word}`}>
                  {index > 0 ? " " : null}
                  <span style={step(index)}>{word}</span>
                </Fragment>
              ))}
            </h1>
            <p>{hero.lead}</p>
          </div>
        </div>

        <Link
          to={localizedPath(locale, hero.primaryCta.href) as never}
          className="cover-cta"
        >
          <span className="cover-cta-icon" aria-hidden="true">
            <span>
              <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.8} />
            </span>
          </span>
          <span className="cover-cta-label">{hero.primaryCta.label}</span>
        </Link>
      </div>
      <ScriptOnce>
        {`(${startCover.toString()})(document.currentScript.parentElement)`}
      </ScriptOnce>
    </section>
  )
}

export { HomeCover }
