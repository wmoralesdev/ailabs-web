import { Fragment, useEffect, useRef } from "react"
import type { CSSProperties, ReactNode } from "react"
import { Link, ScriptOnce, useRouterState } from "@tanstack/react-router"

import { CoverArt } from "@/components/home/cover-art"
import { CoverMenu } from "@/components/home/cover-menu"
import { startCover } from "@/components/home/cover-motion"
import { Eyebrow } from "@/components/ui/eyebrow"
import { useLocaleContext } from "@/lib/locale-context"
import { homePath } from "@/lib/locale-links"
import { alternatePath } from "@/lib/locale-path"
import { cn } from "@/lib/utils"

import "./home-cover.css"
import "./page-cover.css"

/** The place in the entrance, for the delays of `page-cover.css`. */
const step = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * What every page cover carries in place of the site's header: the small
 * white lockup, the way home (only the mark on a phone), and the glass menu.
 */
function CoverChrome() {
  const { locale, content } = useLocaleContext()
  const location = useRouterState({ select: (state) => state.location })
  const alternate = alternatePath(location.pathname)
  const home = homePath(locale)

  return (
    <>
      <Link to={home as never} className="cover-mark">
        <img
          src="/brand/ailabs-light.svg"
          alt="Ai Labs"
          width={1284}
          height={324}
        />
        <img
          src="/brand/ailabs-iso-light.svg"
          alt="Ai Labs"
          width={278}
          height={324}
        />
      </Link>
      <CoverMenu
        locale={locale}
        content={content}
        servicesHref={`${home}#services`}
        languageHref={`${alternate.path}${location.searchStr}`}
        languageLocale={alternate.locale}
      />
    </>
  )
}

type PageCoverProps = {
  /** Id of the H1, which names the section. */
  titleId?: string
  /** A short line over the headline: the page's name, or a link back. */
  eyebrow?: ReactNode
  /** The H1. It enters word by word. */
  title: string
  lead?: string
  /** The buttons, already built: `.btn` and `.text-action` turn light here. */
  actions?: ReactNode
  /** Anything under the actions, such as a note or a list of facts. */
  children?: ReactNode
  /** Beside the words from `lg`, under them before: a photo, a figure. */
  aside?: ReactNode
  className?: string
}

/**
 * The home's cover as the opening of every other page: the same dark rounded
 * panel and the same liquid art, which here opens already poured (the loop
 * over the still, no entrance and no live WebGL). Like the home's, it brings
 * the lockup and the glass menu, so the site's header waits until it has left
 * the screen. The words sit at the bottom left, with the H1 as the display
 * line, and the page may put a photo or a figure beside them.
 */
function PageCover({
  titleId = "hero-title",
  eyebrow,
  title,
  lead,
  actions,
  children,
  aside,
  className,
}: PageCoverProps) {
  const root = useRef<HTMLElement>(null)
  // On the first load the script below already started it.
  useEffect(() => (root.current ? startCover(root.current) : undefined), [])
  const words = title.split(" ")
  const after = words.length

  return (
    <section
      ref={root}
      aria-labelledby={titleId}
      data-cover="in"
      className={cn("cover cover-page", className)}
      suppressHydrationWarning
    >
      <div className="cover-panel">
        <CoverArt settled />
        <CoverChrome />
        <div
          className={cn("page-cover-body", aside ? "page-cover-split" : null)}
        >
          <div className="page-cover-words">
            {eyebrow ? (
              <Eyebrow tone="onDark" className="page-cover-in" style={step(0)}>
                {eyebrow}
              </Eyebrow>
            ) : null}
            <h1 id={titleId} className="display">
              {words.map((word, index) => (
                <Fragment key={`${index}-${word}`}>
                  {index > 0 ? " " : null}
                  <span style={step(index)}>{word}</span>
                </Fragment>
              ))}
            </h1>
            {lead ? (
              <p className="page-cover-lead page-cover-in" style={step(after)}>
                {lead}
              </p>
            ) : null}
            {actions ? (
              <div
                className="page-cover-actions page-cover-in"
                style={step(after + 3)}
              >
                {actions}
              </div>
            ) : null}
            {children ? (
              <div className="page-cover-in" style={step(after + 5)}>
                {children}
              </div>
            ) : null}
          </div>
          {aside ? (
            <div className="page-cover-aside page-cover-in" style={step(4)}>
              {aside}
            </div>
          ) : null}
        </div>
      </div>
      <ScriptOnce>
        {`(${startCover.toString()})(document.currentScript.parentElement)`}
      </ScriptOnce>
    </section>
  )
}

export { CoverChrome, PageCover }
export type { PageCoverProps }
