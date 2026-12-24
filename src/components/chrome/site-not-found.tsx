import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { posterClassName } from "@/components/home/home-styles"
import { BOOKING_PAGE_PATH } from "@/content/booking"
import { useLocaleContext } from "@/lib/locale-context"
import { homePath } from "@/lib/locale-links"
import { localizedPath } from "@/lib/locale-path"
import { cn } from "@/lib/utils"

/**
 * The 404 as a poster, like the one on the booking page: the number printed as
 * live halftone, the pointer moving its light, over the sentence and the two
 * ways out. Its title and `noindex` come from `buildNotFoundHead`.
 */
function SiteNotFound() {
  const { locale, content } = useLocaleContext()
  const { microcopy } = content

  return (
    <section
      aria-labelledby="not-found-title"
      className="hero-screen mx-auto flex w-full max-w-content px-(--space-gutter) pt-1 pb-5"
    >
      <div
        data-halftone-surface
        className={cn(
          posterClassName,
          "flex w-full flex-col justify-between gap-8 p-5 sm:p-8 lg:p-[clamp(1.5rem,2.8vw,2.75rem)]"
        )}
      >
        <HalftoneFigure
          text="404"
          className="max-lg:aspect-[5/2] lg:min-h-40 lg:flex-1"
        />
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h1
            id="not-found-title"
            className="display text-[clamp(2.25rem,1.4rem+3.4vw,4.5rem)] text-balance lg:col-span-7"
          >
            {microcopy.notFoundTitle}
          </h1>
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <p className="max-w-[34ch] text-lead leading-snug">
              {microcopy.notFoundBody}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link to={homePath(locale) as never} className="btn">
                {microcopy.notFoundCtaHome}
                <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
              </Link>
              <Link
                to={localizedPath(locale, BOOKING_PAGE_PATH) as never}
                className="text-action"
              >
                {microcopy.notFoundCtaBooking}
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  strokeWidth={2}
                  className="size-4"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export { SiteNotFound }
