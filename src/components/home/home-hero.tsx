import type { ReactNode } from "react"
import { Link } from "@tanstack/react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, Download04Icon } from "@hugeicons/core-free-icons"

import { PageCover } from "@/components/home/page-cover"
import type { HomeHeroContent, Locale } from "@/content"
import { isInternalHref, routeForHref } from "@/lib/locale-links"

type HomeHeroLinkAction = {
  label: string
  href: string
  external?: boolean
  newTabLabel?: string
  /** Download the file instead of opening it, such as the brand kit. */
  download?: boolean
}

type HomeHeroProps = {
  locale: Locale
  hero: HomeHeroContent
  /** When set, the primary control is this link instead of the booking CTA. */
  primaryAction?: HomeHeroLinkAction
  /** Extra controls after the primary one, such as a second button. */
  extraActions?: ReactNode
  /** A short line under the actions, such as what happens when they open. */
  note?: string
}

/**
 * Opening of `/events`, `/community` and `/brand`: the home's cover as a
 * page cover (`PageCover`), the liquid art behind one headline, one lead,
 * two actions and an optional note. The home has its own cover.
 */
function HomeHero({
  locale,
  hero,
  primaryAction,
  extraActions,
  note,
}: HomeHeroProps) {
  const resolveHref = (href: string) =>
    isInternalHref(href) ? routeForHref(href, locale) : href
  const primaryHref = resolveHref(hero.primaryCta.href)
  const secondaryHref = resolveHref(hero.secondaryCta.href)

  return (
    <PageCover
      eyebrow={hero.label}
      title={hero.headline}
      lead={hero.lead}
      actions={
        <>
          {primaryAction ? (
            <a
              href={primaryAction.href}
              {...(primaryAction.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              {...(primaryAction.download ? { download: true } : {})}
              className="btn"
            >
              {primaryAction.label}
              {primaryAction.newTabLabel ? (
                <span className="sr-only"> {primaryAction.newTabLabel}</span>
              ) : null}
              <HugeiconsIcon
                icon={
                  primaryAction.download ? Download04Icon : ArrowRight01Icon
                }
                strokeWidth={2}
              />
            </a>
          ) : isInternalHref(hero.primaryCta.href) ? (
            <Link to={primaryHref as never} className="btn">
              {hero.primaryCta.label}
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
            </Link>
          ) : (
            <a href={primaryHref} className="btn">
              {hero.primaryCta.label}
              <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
            </a>
          )}
          {extraActions}
          {isInternalHref(hero.secondaryCta.href) ? (
            <Link to={secondaryHref as never} className="text-action">
              {hero.secondaryCta.label}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-4"
              />
            </Link>
          ) : (
            <a href={secondaryHref} className="text-action">
              {hero.secondaryCta.label}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-4"
              />
            </a>
          )}
        </>
      }
    >
      {note ? <p className="-mt-2 text-small text-on-dark/75">{note}</p> : null}
    </PageCover>
  )
}

export { HomeHero }
export type { HomeHeroProps }
