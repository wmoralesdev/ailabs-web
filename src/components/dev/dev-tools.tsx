import { Suspense, lazy, useEffect, useState } from "react"

/**
 * Tools for development only. In a production build `import.meta.env.DEV` is
 * false, so the import below is dropped and nothing of it ships.
 */
const AbSwitcher = import.meta.env.DEV
  ? lazy(() =>
      import("@/components/dev/ab-switcher").then((module) => ({
        default: module.AbSwitcher,
      }))
    )
  : null

function DevTools() {
  // After hydration only: the server never renders it.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!AbSwitcher || !mounted) return null
  return (
    <Suspense fallback={null}>
      <AbSwitcher />
    </Suspense>
  )
}

export { DevTools }
