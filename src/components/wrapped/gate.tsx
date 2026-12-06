import { useEffect, useRef } from "react"
import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"
import { HugeiconsIcon } from "@hugeicons/react"
import { GithubIcon, GoogleIcon } from "@hugeicons/core-free-icons"

import type { Locale, WrappedContent } from "@/content/types"
import { localizedPath } from "@/lib/locale-path"
import { cn } from "@/lib/utils"

import { useReducedMotion } from "./canvas"
import { WRAPPED_YEAR, fill } from "./data"
import { useEntrance, Words } from "./motion"
import { FrameLockup, StoryFrame } from "./player"
import { EXAMPLES, drawExample } from "./preview"
import type { Example } from "./preview"
import { MarkStage, Sheet, accent, display } from "./sheet"
import { loadStillFonts } from "./still"
import { PALETTE } from "./waves"

export type GateKind = "loading" | "notFound" | "noEvents" | "closed" | "error"

const buttonClass =
  "inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98] disabled:opacity-60"
const solid = "bg-white text-[#16131f]"
const ghost = "bg-white/[0.06] text-white ring-1 ring-white/20 backdrop-blur-md"
const linkClass =
  "rounded-sm font-semibold text-white underline decoration-white/40 underline-offset-4 outline-none hover:decoration-white focus-visible:ring-2 focus-visible:ring-white"

/** Who is at the intro: nobody yet, someone signed in, or Clerk still loading. */
export type IntroSession =
  { kind: "pending" } | { kind: "out" } | { kind: "in"; email?: string }

/* ---------- the intro ---------- */

/** Where each example sits in the fan: offset (in card widths) and turn. */
const FAN: Record<Example, { x: number; y: number; turn: number; z: number }> =
  {
    events: { x: -0.66, y: 0.05, turn: -9, z: 1 },
    summary: { x: 0, y: 0, turn: 0, z: 3 },
    day: { x: 0.66, y: 0.05, turn: 9, z: 2 },
  }

/** One example story, set still at the size it is shown. */
function ExampleCard({
  kind,
  copy,
  locale,
}: {
  kind: Example
  copy: WrappedContent
  locale: Locale
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let alive = true
    const draw = () => {
      if (alive) drawExample(canvas, kind, copy, locale)
    }
    const ro = new ResizeObserver(draw)
    void loadStillFonts().then(() => {
      if (!alive) return
      draw()
      ro.observe(canvas)
    }, draw)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [kind, copy, locale])
  return <canvas ref={ref} className="block size-full" />
}

/**
 * The first screen, always: three example stories fanned out between calm
 * waves, the year as the title and one way in. Signed out it offers Google
 * and GitHub (and a code by email for any other address); signed in, one
 * button that opens the stories.
 */
export function WrappedIntro({
  copy,
  locale,
  session,
  onGoogle,
  onGithub,
  onEmail,
  onContinue,
  onSwitch,
}: {
  copy: WrappedContent
  locale: Locale
  session: IntroSession
  onGoogle?: () => void
  onGithub?: () => void
  onEmail?: () => void
  onContinue?: () => void
  onSwitch?: () => void
}) {
  const scope = useRef<HTMLDivElement>(null)
  const fan = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useEntrance(scope)
  // The stories are dealt from a pile into the fan. GSAP moves the card
  // inside each slot; the slot's own turn is CSS and never animates.
  useGSAP(
    () => {
      if (reduced) return
      gsap.from("[data-deal]", {
        y: 40,
        rotation: (i: number) => -FAN[EXAMPLES[i]].turn,
        x: (i: number) => -FAN[EXAMPLES[i]].x * 60,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        delay: 0.1,
      })
    },
    { scope: fan, dependencies: [reduced], revertOnUpdate: true }
  )
  const g = copy.gate
  const year = WRAPPED_YEAR
  const pending = session.kind === "pending"

  return (
    <StoryFrame label={fill(copy.frame, { year })}>
      <Sheet
        palette={PALETTE.cover}
        className="justify-center pt-[max(16cqw,60px)] pb-[7cqw]"
      >
        <div ref={scope} className="contents">
          <div
            ref={fan}
            role="img"
            aria-label={g.examples}
            className="relative h-[min(66cqw,36cqh)] w-full"
          >
            {EXAMPLES.map((kind) => {
              const at = FAN[kind]
              return (
                <div
                  key={kind}
                  className="absolute top-1/2 left-1/2 aspect-[9/16] h-[92%]"
                  style={{
                    zIndex: at.z,
                    transform: `translate(calc(-50% + ${at.x * 100}%), calc(-50% + ${at.y * 100}%)) rotate(${at.turn}deg)`,
                  }}
                >
                  <div
                    data-deal
                    className="size-full overflow-hidden rounded-[2.4cqw] bg-[#09080e] shadow-[0_3cqw_10cqw_-2cqw_rgb(0_0_0/0.85)] ring-1 ring-white/12"
                  >
                    <ExampleCard kind={kind} copy={copy} locale={locale} />
                  </div>
                </div>
              )
            })}
          </div>
          <h1
            className="mt-[7cqw] text-[13cqw] leading-none font-bold tracking-[-0.06em] whitespace-nowrap text-[#b9adff]"
            style={display}
          >
            <Words text={fill(g.introTitle, { year })} />
          </h1>
          <p
            data-enter
            className="mt-[2.6cqw] max-w-[76cqw] text-[4.3cqw] leading-snug text-pretty opacity-85"
          >
            {g.introLead}
          </p>
          <div
            data-enter
            className="mt-[7cqw] flex w-full max-w-[84cqw] flex-col gap-[2.4cqw]"
          >
            {session.kind === "in" ? (
              <button
                type="button"
                onClick={onContinue}
                className={cn(buttonClass, solid, "w-full")}
              >
                {g.continueCta}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onGoogle}
                  disabled={pending}
                  className={cn(buttonClass, solid, "w-full")}
                >
                  <HugeiconsIcon icon={GoogleIcon} size={18} strokeWidth={2} />
                  {g.google}
                </button>
                <button
                  type="button"
                  onClick={onGithub}
                  disabled={pending}
                  className={cn(buttonClass, ghost, "w-full")}
                >
                  <HugeiconsIcon icon={GithubIcon} size={18} strokeWidth={2} />
                  {g.github}
                </button>
              </>
            )}
          </div>
          <p
            data-enter
            className="mt-[3.6cqw] max-w-[80cqw] text-[3.4cqw] leading-snug text-pretty opacity-70"
          >
            {session.kind === "in"
              ? session.email
                ? fill(g.signedInAs, { email: session.email })
                : null
              : g.introHint}
          </p>
          <p data-enter className="mt-[1.6cqw] text-[3.4cqw] leading-snug">
            {session.kind === "in" ? (
              <button type="button" onClick={onSwitch} className={linkClass}>
                {g.switchAccount}
              </button>
            ) : (
              <>
                <span className="opacity-70">{g.emailPrompt} </span>
                <button
                  type="button"
                  onClick={onEmail}
                  disabled={pending}
                  className={linkClass}
                >
                  {g.emailCta}
                </button>
              </>
            )}
          </p>
          <nav
            data-enter
            aria-label={g.language}
            className="mt-[6cqw] flex gap-[6cqw] text-[3.6cqw]"
            style={accent}
          >
            {(
              [
                ["es", "Español"],
                ["en", "English"],
              ] as const
            ).map(([to, name]) => (
              <a
                key={to}
                href={localizedPath(to, "/wrapped")}
                hrefLang={to}
                lang={to}
                aria-current={to === locale ? "page" : undefined}
                className={cn(
                  "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-white",
                  to === locale ? "text-white" : "opacity-55 hover:opacity-90"
                )}
              >
                {name}
              </a>
            ))}
          </nav>
        </div>
      </Sheet>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[5cqw] pt-[6.6cqw]">
        <FrameLockup />
      </div>
    </StoryFrame>
  )
}

/* ---------- loading and dead ends ---------- */

/**
 * The screens between the intro and the stories, built like the cover:
 * the hero mark printed live, a headline and one way forward (try another
 * account, go to the events, try again). Loading keeps the same sheet so
 * the cover follows without a jump.
 */
export function WrappedGate({
  kind,
  copy,
  locale,
  onOtherEmail,
  onRetry,
}: {
  kind: GateKind
  copy: WrappedContent
  locale: Locale
  onOtherEmail?: () => void
  onRetry?: () => void
}) {
  const scope = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const year = WRAPPED_YEAR
  const g = copy.gate
  const events = (
    <a
      href={localizedPath(locale, "/events")}
      className={cn(buttonClass, solid)}
    >
      {g.eventsCta}
    </a>
  )
  const screen = {
    loading: {
      title: fill(g.signedOutTitle, { year }),
      body: g.loading,
      action: null,
    },
    notFound: {
      title: g.notFoundTitle,
      body: g.notFoundBody,
      action: (
        <button
          type="button"
          onClick={onOtherEmail}
          className={cn(buttonClass, solid)}
        >
          {g.otherEmailCta}
        </button>
      ),
    },
    noEvents: {
      title: g.noEventsTitle,
      body: fill(g.noEventsBody, { year }),
      action: events,
    },
    closed: {
      title: fill(g.signedOutTitle, { year }),
      body: g.closedBody,
      action: events,
    },
    error: {
      title: g.errorTitle,
      body: g.errorBody,
      action: (
        <button
          type="button"
          onClick={onRetry}
          className={cn(buttonClass, solid)}
        >
          {g.retryCta}
        </button>
      ),
    },
  }[kind]
  const loading = kind === "loading"

  return (
    <StoryFrame label={fill(copy.frame, { year })}>
      <Sheet
        palette={PALETTE.cover}
        calm={false}
        className="justify-center"
        backdrop={<MarkStage palette={PALETTE.cover} />}
      >
        <div ref={scope} className="contents">
          <div
            data-halftone-slot
            aria-hidden="true"
            className="aspect-[278/324] w-[52cqw]"
          />
          <p
            data-enter
            className="mt-[6cqw] text-[4.4cqw] opacity-80"
            style={accent}
          >
            {fill(g.eyebrow, { year })}
          </p>
          <h1
            className="mt-[2.4cqw] text-[8cqw] leading-[1.04] font-bold tracking-[-0.05em] text-balance text-white"
            style={display}
          >
            <Words text={screen.title} />
          </h1>
          <p
            data-enter
            role={loading ? "status" : undefined}
            className="mt-[5cqw] max-w-[76cqw] text-[4.3cqw] leading-snug text-pretty opacity-85"
          >
            {/* CSS pulses the words; GSAP owns the paragraph's entrance. */}
            <span className={loading ? "recap-pending" : undefined}>
              {screen.body}
            </span>
          </p>
          {screen.action ? (
            <div data-enter className="mt-[8cqw]">
              {screen.action}
            </div>
          ) : null}
        </div>
      </Sheet>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[5cqw] pt-[6.6cqw]">
        <FrameLockup />
      </div>
    </StoryFrame>
  )
}
