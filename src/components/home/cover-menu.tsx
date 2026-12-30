import type { CSSProperties } from "react"
import { Link } from "@tanstack/react-router"

import { getChromeNavItems } from "@/components/chrome/chrome-nav-items"
import type { Locale, SiteContent } from "@/content"

/**
 * What React knows of the lens, which the script draws. One object for every
 * render: a new one would make React empty the lens each time.
 */
const LENS = { __html: "" }

/** The place in the entrance, for the delays of `home-cover.css`. */
const step = (index: number) => ({ "--i": index }) as CSSProperties

type CoverMenuProps = {
  locale: Locale
  content: SiteContent
  /** The services: the home's section, from the home or from any page. */
  servicesHref: string
  /** The same page in the other language. */
  languageHref: string
  languageLocale: Locale
}

/**
 * The covers' glass menu: services, events and language, in a drop of glass
 * that stretches from the right. `startCover` bends what passes behind it.
 * While a cover is on screen it stands for the site's header.
 */
function CoverMenu({
  locale,
  content,
  servicesHref,
  languageHref,
  languageLocale,
}: CoverMenuProps) {
  const { chrome, microcopy } = content
  const nav = getChromeNavItems(chrome.nav, locale)

  return (
    <nav className="cover-menu" aria-label={microcopy.primaryNavigation}>
      <div className="cover-glass" suppressHydrationWarning />
      <svg
        className="cover-lens"
        aria-hidden="true"
        dangerouslySetInnerHTML={LENS}
        suppressHydrationWarning
      />
      <a href={servicesHref} style={step(0)}>
        {nav.services.label}
      </a>
      <Link to={nav.events.to as never} style={step(1)}>
        {nav.events.label}
      </Link>
      <a
        href={languageHref}
        hrefLang={languageLocale}
        lang={languageLocale}
        style={step(2)}
      >
        {microcopy.languageSwitch}
      </a>
    </nav>
  )
}

export { CoverMenu }
