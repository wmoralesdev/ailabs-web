import { ClerkProvider, useClerk, useUser } from "@clerk/tanstack-react-start"
import { shadcn } from "@clerk/ui/themes"
import { useEffect, useState } from "react"

import type { Locale, WrappedContent } from "@/content/types"
import { getMyWrapped, getWrappedPreview } from "@/server/recap"
import type { WrappedResult } from "@/server/recap"

import { FIXTURE, FIXTURE_ONE } from "./fixture"
import { WrappedGate } from "./gate"
import type { GateKind } from "./gate"
import { WrappedStage } from "./player"
import { STORIES } from "./stories"

type PageProps = {
  locale: Locale
  copy: WrappedContent
  /** A story id to open on. */
  focus?: string
  /** `vite dev` only: who to show instead of the signed-in person. */
  demo?: string
}

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  string | undefined

/**
 * `/wrapped` for one person: Clerk signs them in with the address they used
 * on Luma and the server returns only their year. Clerk wraps this page
 * alone, never the root. Without keys the page says the stories open soon;
 * in `vite dev` it plays a preview member instead (see `WrappedDemo`).
 */
export function WrappedPage(props: PageProps) {
  if (import.meta.env.DEV && (props.demo || !publishableKey)) {
    return <WrappedDemo {...props} demo={props.demo ?? "db"} />
  }
  if (!publishableKey) {
    return <WrappedGate kind="closed" copy={props.copy} locale={props.locale} />
  }
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={{ theme: shadcn }}
    >
      <WrappedSignedIn {...props} />
    </ClerkProvider>
  )
}

/** Where a result leaves the visitor when it is not their year. */
const GATE_FOR: Record<Exclude<WrappedResult["status"], "ok">, GateKind> = {
  unauthenticated: "signedOut",
  not_found: "notFound",
  no_events: "noEvents",
  unavailable: "closed",
}

function WrappedSignedIn({ locale, copy, focus }: PageProps) {
  const clerk = useClerk()
  const { isLoaded, isSignedIn } = useUser()
  const [result, setResult] = useState<WrappedResult | "error" | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return
    let alive = true
    getMyWrapped().then(
      (r) => {
        if (alive) setResult(r)
      },
      () => {
        if (alive) setResult("error")
      }
    )
    return () => {
      alive = false
    }
  }, [isLoaded, isSignedIn, attempt])

  const back = () => window.location.pathname
  const signIn = () =>
    void clerk.openSignIn({
      forceRedirectUrl: back(),
      signUpForceRedirectUrl: back(),
    })
  const gate = (kind: GateKind) => (
    <WrappedGate
      kind={kind}
      copy={copy}
      locale={locale}
      onSignIn={signIn}
      onOtherEmail={() => void clerk.signOut({ redirectUrl: back() })}
      onRetry={() => {
        setResult(null)
        setAttempt((n) => n + 1)
      }}
    />
  )

  if (!isLoaded) return gate("loading")
  if (!isSignedIn) return gate("signedOut")
  if (result === null) return gate("loading")
  if (result === "error") return gate("error")
  if (result.status !== "ok") return gate(GATE_FOR[result.status])
  return (
    <WrappedStage
      stories={STORIES}
      data={result.data}
      copy={copy}
      locale={locale}
      focus={focus}
    />
  )
}

/** `?demo=` values that show one of the screens before the stories. */
const DEMO_GATES: Record<string, GateKind> = {
  fuera: "signedOut",
  cargando: "loading",
  nadie: "notFound",
  nuevo: "noEvents",
  cerrado: "closed",
  error: "error",
}

/**
 * `vite dev` only, for reviewing without signing in: `?demo=db` (the
 * default) plays the preview member from Neon, `fixture` and `uno` play
 * made-up members (a regular and a first-timer), and the `DEMO_GATES`
 * names show the screens before the stories.
 */
function WrappedDemo({ locale, copy, focus, demo }: PageProps) {
  const fixed =
    demo === "fixture" ? FIXTURE : demo === "uno" ? FIXTURE_ONE : null
  const gate = demo ? DEMO_GATES[demo] : undefined
  const [result, setResult] = useState<WrappedResult | null>(null)

  useEffect(() => {
    if (fixed || gate) return
    let alive = true
    getWrappedPreview().then(
      (r) => {
        if (alive) setResult(r)
      },
      () => {
        if (alive) setResult({ status: "unavailable" })
      }
    )
    return () => {
      alive = false
    }
  }, [fixed, gate])

  if (gate) return <WrappedGate kind={gate} copy={copy} locale={locale} />
  // Without a database the preview falls back to the made-up regular.
  const data =
    fixed ?? (result ? (result.status === "ok" ? result.data : FIXTURE) : null)
  if (!data) return <WrappedGate kind="loading" copy={copy} locale={locale} />
  return (
    <WrappedStage
      stories={STORIES}
      data={data}
      copy={copy}
      locale={locale}
      focus={focus}
    />
  )
}
