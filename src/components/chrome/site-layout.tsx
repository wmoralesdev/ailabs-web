import { useEffect } from "react"
import { Outlet } from "@tanstack/react-router"

import { SiteFooter } from "@/components/chrome/site-footer"
import { SiteHeader } from "@/components/chrome/site-header"
import { DevTools } from "@/components/dev/dev-tools"
import { startAnalytics } from "@/lib/analytics"
import { useLocaleContext } from "@/lib/locale-context"

const chromeShellClassName = "flex min-h-dvh flex-col"
// Main sits above the sticky footer so the footer is revealed as it scrolls away.
const mainClassName = "relative z-10 flex flex-1 flex-col bg-background"

function SiteLayout() {
  const { locale, content } = useLocaleContext()
  useEffect(() => startAnalytics(), [])

  return (
    <div className={chromeShellClassName}>
      <a
        href="#main"
        className="btn sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:z-50 focus-visible:px-5"
      >
        {content.microcopy.skipToContent}
      </a>
      <SiteHeader
        locale={locale}
        chrome={content.chrome}
        microcopy={content.microcopy}
        showBrandLink
      />
      <main id="main" tabIndex={-1} className={mainClassName}>
        <Outlet />
      </main>
      <SiteFooter
        locale={locale}
        footer={content.chrome.footer}
        legalPublished={content.legal.status === "published"}
      />
      <DevTools />
    </div>
  )
}

export { SiteLayout }
