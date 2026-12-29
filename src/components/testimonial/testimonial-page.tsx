import { Fragment, useEffect, useId, useRef, useState } from "react"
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
import { cn } from "@/lib/utils"

type TestimonialPageProps = {
  locale: Locale
  copy: TestimonialContent
}

/** "Ana" for "Ana Pérez", but the whole name after an "Ing." or a "Dr.". */
function firstName(name: string) {
  const first = name.split(" ")[0]
  return first.endsWith(".") ? name : first
}

/**
 * `/testimonio`: one question, answered in a sentence or two. The title is the
 * question and the label of the text. From `lg` it is one screen, with the
 * testimonial as a poster at the right; below that the poster waits for the
 * confirmation. Nothing sent here is published by itself.
 */
function TestimonialPage({ locale, copy }: TestimonialPageProps) {
  const root = useRef<HTMLElement>(null)
  const thanks = useRef<HTMLHeadingElement>(null)
  const quoteId = useId()
  const leadId = useId()
  useHomeEntrance(root, "hero", locale)
  const [written, setWritten] = useState<Written>({
    quote: "",
    name: "",
    role: "",
    photo: null,
  })
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (!sent) return
    window.scrollTo({ top: 0, behavior: "instant" })
    thanks.current?.focus({ preventScroll: true })
  }, [sent])

  return (
    <section
      ref={root}
      aria-label={copy.headline}
      className="hero-screen mx-auto grid w-full max-w-[47.5rem] grid-cols-1 content-start gap-6 px-(--space-gutter) pt-3 pb-10 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_minmax(22rem,39%)] lg:grid-rows-[minmax(0,1fr)_auto_auto_minmax(0,1fr)] lg:content-stretch lg:gap-x-[clamp(2.5rem,5vw,5.5rem)] lg:gap-y-0 lg:pt-1 lg:pb-5 lg:pl-[max(var(--space-gutter),calc((100%-var(--max-width))/2+var(--space-gutter)))]"
    >
      <header
        className={cn(
          "flex flex-col gap-3 lg:col-start-1 lg:row-start-2 lg:mb-[clamp(1.5rem,4vh,2.5rem)] lg:gap-4",
          sent && "sr-only"
        )}
      >
        <h1 className="display text-[clamp(2rem,1.15rem+3.9vw,4.25rem)] text-balance lg:[@media(max-height:50rem)]:text-5xl">
          <label htmlFor={sent ? undefined : quoteId}>
            {copy.headline.split(" ").map((word, index) => (
              <Fragment key={`${index}-${word}`}>
                {index > 0 ? " " : null}
                <span data-home-word className="inline-block">
                  {word}
                </span>
              </Fragment>
            ))}
          </label>
        </h1>
        <p
          id={leadId}
          data-home-entrance
          className="max-w-[58ch] text-[clamp(1rem,0.92rem+0.45vw,1.1875rem)] leading-[1.45] text-muted-foreground"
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
            {fill(copy.sentTitle, { name: firstName(written.name) })}
          </h2>
          <p className="max-w-prose text-muted-foreground">{copy.sentBody}</p>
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
            quoteId={quoteId}
            leadId={leadId}
            written={written}
            onWrite={setWritten}
            onSent={() => setSent(true)}
          />
        </div>
      )}

      <TestimonialPoster copy={copy} written={written} sent={sent} />
    </section>
  )
}

export { TestimonialPage }
export type { TestimonialPageProps }
