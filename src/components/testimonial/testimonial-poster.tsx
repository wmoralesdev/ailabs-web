import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { posterClassName } from "@/components/home/home-styles"
import type { Written } from "@/components/testimonial/testimonial-form"
import type { TestimonialContent } from "@/content"
import type { HalftoneGlyph } from "@/lib/halftone-glyphs"
import { cn } from "@/lib/utils"

/** How long the tick stays before the poster goes back to the quote mark. */
const CHECK_MS = 1500

/**
 * An opening quotation mark, outlined from the display face. As text Safari
 * would print it small: it measures a letter down to its baseline, and the ink
 * of this one ends far above it.
 */
const quotationMark: HalftoneGlyph = {
  box: [29.76, 24],
  fill: "M16.98 24V16.77Q16.98 10.02 20.22 5.67Q23.46 1.32 29.76 0V5.45Q26.93 6.12 25.25 7.92Q23.56 9.73 23.08 12.26H28.09V24ZM0 24V16.77Q0 10.02 3.24 5.67Q6.48 1.32 12.79 0V5.45Q9.96 6.12 8.27 7.92Q6.58 9.73 6.1 12.26H11.11V24Z",
}

/** The type goes from `max` to `min`, in pixels, until the words fit. */
const TYPE = { max: 64, min: 14, step: 2 }
/**
 * A line holds about twenty letters at the largest size, so only a word longer
 * than that is ever broken in two.
 */
const LINE_EM = 10

/** Sets the words as large as their box allows, however many there are. */
function useFittedType(words: string) {
  const box = useRef<HTMLQuoteElement>(null)

  const fit = useCallback(() => {
    const element = box.current
    // Hidden, it has no size; it is measured when it shows.
    if (!element?.clientWidth) return
    let size = Math.min(TYPE.max, Math.floor(element.clientWidth / LINE_EM))
    element.style.fontSize = `${size}px`
    while (size > TYPE.min && element.scrollHeight > element.clientHeight) {
      size = Math.max(TYPE.min, size - TYPE.step)
      element.style.fontSize = `${size}px`
    }
  }, [])

  useLayoutEffect(fit, [fit, words])

  useEffect(() => {
    if ("fonts" in document) void document.fonts.ready.then(fit)
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [fit])

  return box
}

type TestimonialPosterProps = {
  copy: TestimonialContent
  written: Written
  sent: boolean
}

/**
 * The testimonial as it would be published: a quotation mark printed as live
 * halftone, the words, and who says them, with the photo if there is one. From
 * `lg` it stands beside the form and follows what is typed; the mark does not
 * depend on it, so no key redraws it. When the testimonial is sent it prints a
 * tick, goes back to the mark and stays as the picture of the confirmation, on
 * phones too.
 */
function TestimonialPoster({ copy, written, sent }: TestimonialPosterProps) {
  /** The tick had its moment and the mark is back. */
  const [ticked, setTicked] = useState(false)
  const { quote, name, role, photo } = written
  const words = useFittedType([quote, name, role, !photo, sent].join("\n"))

  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => setTicked(true), CHECK_MS)
    return () => clearTimeout(timer)
  }, [sent])

  return (
    <figure
      data-home-entrance
      data-halftone-surface
      // Until it is sent it only repeats what the fields already say.
      aria-hidden={sent ? undefined : true}
      className={cn(
        posterClassName,
        "min-h-88 flex-col gap-4 p-5 sm:p-7",
        "lg:sticky lg:top-[calc(var(--site-header-height)+0.25rem)] lg:col-start-2 lg:row-span-full lg:row-start-1 lg:flex lg:h-[calc(100svh-var(--site-header-height)-1.5rem)] lg:gap-[clamp(1rem,3vh,2rem)] lg:self-start lg:p-[clamp(1.5rem,2.4vw,2.5rem)]",
        sent ? "flex" : "hidden"
      )}
    >
      <HalftoneFigure
        glyph={quotationMark}
        check={sent && !ticked}
        className="h-24 w-36 shrink-0 lg:h-[clamp(6rem,17vh,13rem)] lg:w-[clamp(9rem,25.5vh,19.5rem)]"
      />
      <blockquote
        ref={words}
        className={cn(
          // Lines this tight leave the last descenders out of the box; without
          // the padding they would count as text that does not fit. And under
          // reduced motion every change is a very short transition, so without
          // `transition-none` each size would be measured with the one before.
          "display max-h-120 min-h-0 overflow-y-auto pb-[0.1em] leading-[1.16] [overflow-wrap:anywhere] transition-none lg:max-h-none lg:flex-1",
          !quote && "opacity-70"
        )}
      >
        {quote || copy.posterInvite}
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-4 [overflow-wrap:anywhere]">
        {photo ? (
          // The name is right beside it.
          <img
            src={photo}
            alt=""
            className="size-16 shrink-0 rounded-full object-cover lg:size-20"
          />
        ) : null}
        <div className="min-w-0">
          <span
            className={cn(
              "block text-lg leading-tight font-semibold lg:text-[1.375rem]",
              !name && "opacity-70"
            )}
          >
            {name || copy.posterName}
          </span>
          <span
            className={cn(
              "mt-1 block text-small leading-snug lg:text-base",
              !role && "opacity-70"
            )}
          >
            {role || copy.posterRole}
          </span>
        </div>
      </figcaption>
    </figure>
  )
}

export { TestimonialPoster }
