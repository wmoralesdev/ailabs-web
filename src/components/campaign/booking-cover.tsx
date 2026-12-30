import { Fragment, useEffect, useRef } from "react"
import type { CSSProperties, ReactNode } from "react"
import { ScriptOnce } from "@tanstack/react-router"

import { CoverArt } from "@/components/home/cover-art"
import { startCover } from "@/components/home/cover-motion"
import { CoverChrome } from "@/components/home/page-cover"
import { cn } from "@/lib/utils"

import "@/components/home/home-cover.css"
import "@/components/home/page-cover.css"
import "./booker.css"

/** The place in the entrance, for the delays of `page-cover.css`. */
const step = (index: number) => ({ "--i": index }) as CSSProperties

/**
 * The pages' cover (`PageCover`) as the whole of `/agendar`: the same dark
 * rounded panel and liquid art, already poured (the loop over the still, no
 * live WebGL), the lockup and the glass menu, and the booker inside it in
 * place of the words. The site's header waits until it has left the screen.
 * The panel is one screen and grows when the form needs more. It is dark in
 * both themes, like the footer, so what sits on it reads the dark tokens.
 */
function BookingCover({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  // On the first load the script below already started it.
  useEffect(() => (root.current ? startCover(root.current) : undefined), [])

  return (
    <div
      ref={root}
      data-cover="in"
      className="cover cover-page booking-cover"
      suppressHydrationWarning
    >
      <div className="cover-panel">
        <CoverArt settled />
        <CoverChrome />
        {children}
      </div>
      <ScriptOnce>
        {`(${startCover.toString()})(document.currentScript.parentElement)`}
      </ScriptOnce>
    </div>
  )
}

type BookingWordsProps = {
  /** Id of the H1, when it names its section. */
  id?: string
  headline: string
  lead: string
  /** Out of sight but still read, once the form or the confirmation shows. */
  hidden?: boolean
  className?: string
}

/**
 * The page's H1, entering word by word like the cover's (CSS, so it runs
 * without JavaScript and stops under reduced motion), and the lead after it.
 */
function BookingWords({
  id,
  headline,
  lead,
  hidden,
  className,
}: BookingWordsProps) {
  const words = headline.split(" ")
  return (
    <header
      className={cn(
        "booking-words flex flex-col gap-3 lg:gap-4",
        hidden && "sr-only",
        className
      )}
    >
      <h1
        id={id}
        className="display text-[clamp(2rem,0.95rem+4.2vw,3.75rem)] text-balance lg:text-[clamp(2.5rem,3.9cqw,3.75rem)] lg:[@media(max-height:50rem)]:text-[2.5rem]"
      >
        {words.map((word, index) => (
          <Fragment key={`${index}-${word}`}>
            {index > 0 ? " " : null}
            <span style={step(index)}>{word}</span>
          </Fragment>
        ))}
      </h1>
      <p
        className="booking-lead page-cover-in max-w-[44ch] text-[clamp(1rem,0.92rem+0.45vw,1.3125rem)] leading-[1.45] lg:[@media(max-height:50rem)]:text-base"
        style={step(words.length)}
      >
        {lead}
      </p>
    </header>
  )
}

export { BookingCover, BookingWords, step as coverStep }
