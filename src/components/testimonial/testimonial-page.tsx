import { Fragment, useEffect, useRef, useState } from "react"
import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { TestimonialForm } from "@/components/testimonial/testimonial-form"
import type { Written } from "@/components/testimonial/testimonial-form"
import { TestimonialPoster } from "@/components/testimonial/testimonial-poster"
import type { Locale, TestimonialContent } from "@/content"
import { fill } from "@/lib/fill"
import { useHomeEntrance } from "@/lib/home-motion"
import { localizedPath } from "@/lib/locale-path"
import type { Testimonial } from "@/lib/testimonial"
import { cn } from "@/lib/utils"

type TestimonialPageProps = {
  locale: Locale
  copy: TestimonialContent
  /** The events with a page, for the first question. */
  events: ReadonlyArray<{ slug: string; name: string }>
  /** The event the link was sent for (`?evento=`). */
  evento?: string
}

/** "Ana" for "Ana Pérez", but the whole name after an "Ing." or a "Dr.". */
function firstName(name: string) {
  const first = name.split(" ")[0]
  return first.endsWith(".") ? name : first
}

/**
 * `/testimonio`: from `lg` one screen, with the title, the lead and the form at
 * the left and the testimonial as a poster at the right. Below that the form
 * comes first and the poster waits for the confirmation. Nothing sent here is
 * published by itself.
 */
function TestimonialPage({
  locale,
  copy,
  events,
  evento,
}: TestimonialPageProps) {
  const root = useRef<HTMLElement>(null)
  const thanks = useRef<HTMLHeadingElement>(null)
  useHomeEntrance(root, "hero", locale)
  const [written, setWritten] = useState<Written>({
    quote: "",
    name: "",
    role: "",
  })
  const [sent, setSent] = useState<Testimonial>()

  useEffect(() => {
    if (!sent) return
    window.scrollTo({ top: 0, behavior: "instant" })
    thanks.current?.focus({ preventScroll: true })
  }, [sent])

  const [beforeEmail, afterEmail] = copy.sentBody.split("{email}")

  return (
    <section
      ref={root}
      aria-label={copy.headline}
      className="hero-screen mx-auto grid w-full max-w-[47.5rem] grid-cols-1 content-start gap-6 px-(--space-gutter) pt-3 pb-10 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_minmax(22rem,39%)] lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:content-stretch lg:gap-x-[clamp(2.5rem,5vw,5.5rem)] lg:gap-y-0 lg:pt-1 lg:pb-5 lg:pl-[max(var(--space-gutter),calc((100%-var(--max-width))/2+var(--space-gutter)))]"
    >
      <header
        className={cn(
          "flex flex-col gap-3 lg:col-start-1 lg:row-start-2 lg:mb-[clamp(1.25rem,3.4vh,2.25rem)]",
          sent && "sr-only"
        )}
      >
        <h1 className="display text-[clamp(1.75rem,0.95rem+4.2vw,3.75rem)] text-balance lg:[@media(max-height:60rem)]:text-[2.75rem]">
          {copy.headline.split(" ").map((word, index) => (
            <Fragment key={`${index}-${word}`}>
              {index > 0 ? " " : null}
              <span data-home-word className="inline-block">
                {word}
              </span>
            </Fragment>
          ))}
        </h1>
        <p
          data-home-entrance
          className="max-w-[58ch] text-[clamp(1rem,0.92rem+0.45vw,1.1875rem)] leading-[1.45] text-muted-foreground lg:[@media(max-height:60rem)]:text-base"
        >
          {copy.lead}
        </p>
      </header>

      {sent ? (
        <div className="flex flex-col items-start gap-4 py-1 text-[clamp(1.0625rem,1rem+0.35vw,1.3125rem)] motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 lg:col-start-1 lg:row-span-full lg:row-start-1 lg:self-center lg:py-4">
          <h2
            ref={thanks}
            tabIndex={-1}
            className="display text-[clamp(2.25rem,1.5rem+3.4vw,4.25rem)] [overflow-wrap:anywhere] outline-none"
          >
            {fill(copy.sentTitle, { name: firstName(sent.name) })}
          </h2>
          <p className="max-w-prose text-muted-foreground">
            {beforeEmail}
            <strong className="font-semibold break-words text-foreground">
              {sent.email}
            </strong>
            {afterEmail}
          </p>
          <Link
            to={localizedPath(locale, "/events") as never}
            className="btn min-h-12 px-6"
          >
            {copy.sentCta}
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
          </Link>
        </div>
      ) : (
        <div data-home-entrance className="lg:col-start-1 lg:row-start-3">
          <TestimonialForm
            locale={locale}
            copy={copy}
            events={events}
            evento={evento}
            written={written}
            onWrite={setWritten}
            onSent={setSent}
          />
        </div>
      )}

      <TestimonialPoster
        copy={copy}
        written={sent ?? written}
        sent={Boolean(sent)}
      />
    </section>
  )
}

export { TestimonialPage }
export type { TestimonialPageProps }
