import { ClerkProvider, useClerk, useUser } from "@clerk/tanstack-react-start"
import { shadcn } from "@clerk/ui/themes"
import { useEffect, useRef, useState } from "react"

import type { Locale, WrappedContent } from "@/content/types"
import { getMyWrapped, getWrappedPreview } from "@/server/recap"
import type { WrappedResult } from "@/server/recap"

import { preloadBeat, unlockBeat } from "./beat"
import { FIXTURE, FIXTURE_ONE } from "./fixture"
import { WrappedGate, WrappedIntro } from "./gate"
import type { GateKind } from "./gate"
import { useStoryImages } from "./images"
import { WrappedStage } from "./player"
import { STORIES } from "./stories"

type PageProps = {
  locale: Locale
  copy: WrappedContent
  /** A story id to open on, skipping the intro. */
  focus?: string
  /** Back from Google or GitHub: finish signing in. */
  sso?: boolean
  /** `vite dev` only: who to show instead of the signed-in person. */
  demo?: string
}

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  string | undefined

/**
 * `/wrapped` for one person. The intro always comes first; Clerk signs
 * people in with Google, GitHub or a code by email, and the server returns
 * only the year of the address they used on Luma. Clerk wraps this page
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
const GATE_FOR: Record<
  Exclude<WrappedResult["status"], "ok" | "unauthenticated">,
  GateKind
> = {
  not_found: "notFound",
  no_events: "noEvents",
  unavailable: "closed",
}

function WrappedSignedIn({ locale, copy, focus, sso }: PageProps) {
  const clerk = useClerk()
  const { isLoaded, isSignedIn, user } = useUser()
  const [result, setResult] = useState<WrappedResult | "error" | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [started, setStarted] = useState(Boolean(focus))
  const back = () => window.location.pathname

  // Back from Google or GitHub: Clerk finishes the sign-in (or creates the
  // account the first time) and returns to the intro, signed in.
  const finishing = useRef(false)
  useEffect(() => {
    if (!sso || !isLoaded || finishing.current) return
    finishing.current = true
    const to = back()
    clerk
      .handleRedirectCallback({
        signInForceRedirectUrl: to,
        signUpForceRedirectUrl: to,
        continueSignUpUrl: to,
      })
      .catch(() => window.location.replace(to))
  }, [sso, isLoaded, clerk])

  // The year loads behind the intro, so "Continue" opens it at once, and
  // its images render right after, so every download is a tap.
  const images = useStoryImages(
    STORIES,
    result !== null && result !== "error" && result.status === "ok"
      ? result.data
      : null,
    copy,
    locale
  )
  useEffect(() => {
    if (!isLoaded || !isSignedIn || sso) return
    let alive = true
    preloadBeat()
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
  }, [isLoaded, isSignedIn, sso, attempt])

  const oauth = (strategy: "oauth_google" | "oauth_github") => {
    const to = back()
    void clerk.client.signIn.authenticateWithRedirect({
      strategy,
      redirectUrl: `${to}?sso=1`,
      redirectUrlComplete: to,
    })
  }
  const signOut = () => {
    setStarted(false)
    setResult(null)
    void clerk.signOut({ redirectUrl: back() })
  }

  if (sso) return <WrappedGate kind="loading" copy={copy} locale={locale} />
  if (!started || !isSignedIn) {
    return (
      <WrappedIntro
        copy={copy}
        locale={locale}
        session={
          !isLoaded
            ? { kind: "pending" }
            : isSignedIn
              ? { kind: "in", email: user.primaryEmailAddress?.emailAddress }
              : { kind: "out" }
        }
        onGoogle={() => oauth("oauth_google")}
        onGithub={() => oauth("oauth_github")}
        onEmail={() =>
          void clerk.openSignIn({
            forceRedirectUrl: back(),
            signUpForceRedirectUrl: back(),
          })
        }
        onContinue={() => {
          unlockBeat()
          setStarted(true)
        }}
        onSwitch={signOut}
      />
    )
  }
  const gate = (kind: GateKind) => (
    <WrappedGate
      kind={kind}
      copy={copy}
      locale={locale}
      onOtherEmail={signOut}
      onRetry={() => {
        setResult(null)
        setAttempt((n) => n + 1)
      }}
    />
  )
  if (result === null) return gate("loading")
  if (result === "error") return gate("error")
  if (result.status === "unauthenticated") return gate("loading")
  if (result.status !== "ok") return gate(GATE_FOR[result.status])
  return (
    <WrappedStage
      stories={STORIES}
      data={result.data}
      copy={copy}
      locale={locale}
      focus={focus}
      images={images}
    />
  )
}

/** `?demo=` values that show one of the screens between the intro and the stories. */
const DEMO_GATES: Record<string, GateKind> = {
  cargando: "loading",
  nadie: "notFound",
  nuevo: "noEvents",
  cerrado: "closed",
  error: "error",
}

/**
 * `vite dev` only, for reviewing without signing in: `?demo=db` (the
 * default) plays the preview member from Neon, `fixture` and `uno` play
 * made-up members (a regular and a first-timer), `fuera` shows the intro
 * signed out and the `DEMO_GATES` names the screens in between. The intro
 * comes first unless `?ver=` opens a story.
 */
function WrappedDemo({ locale, copy, focus, demo }: PageProps) {
  const fixed =
    demo === "fixture" ? FIXTURE : demo === "uno" ? FIXTURE_ONE : null
  const gate = demo ? DEMO_GATES[demo] : undefined
  const [started, setStarted] = useState(Boolean(focus))
  const [result, setResult] = useState<WrappedResult | null>(null)

  useEffect(() => {
    if (gate || demo === "fuera") return
    preloadBeat()
    if (fixed) return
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
  }, [fixed, gate, demo])

  // Without a database the preview falls back to the made-up regular.
  const data =
    fixed ?? (result ? (result.status === "ok" ? result.data : FIXTURE) : null)
  const images = useStoryImages(STORIES, data, copy, locale)

  if (gate) return <WrappedGate kind={gate} copy={copy} locale={locale} />
  if (demo === "fuera" || !started) {
    return (
      <WrappedIntro
        copy={copy}
        locale={locale}
        session={
          demo === "fuera"
            ? { kind: "out" }
            : { kind: "in", email: "sofia@ejemplo.com" }
        }
        onContinue={() => {
          unlockBeat()
          setStarted(true)
        }}
        onSwitch={() => setStarted(false)}
      />
    )
  }
  if (!data) return <WrappedGate kind="loading" copy={copy} locale={locale} />
  return (
    <WrappedStage
      stories={STORIES}
      data={data}
      copy={copy}
      locale={locale}
      focus={focus}
      images={images}
    />
  )
}
