import { useRef } from "react"

import type { Locale, WrappedContent } from "@/content/types"
import { localizedPath } from "@/lib/locale-path"

import { WRAPPED_YEAR, fill } from "./data"
import { useEntrance, Words } from "./motion"
import { FrameLockup, StoryFrame } from "./player"
import { MarkStage, Sheet, accent, display } from "./sheet"
import { PALETTE } from "./waves"

export type GateKind =
  "signedOut" | "loading" | "notFound" | "noEvents" | "closed" | "error"

const buttonClass =
  "inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-[#16131f] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"

/**
 * The screens before the stories, built like the cover: the hero mark
 * printed live, a headline and one way forward (sign in, try another
 * address, go to the events). Loading keeps the same sheet so the cover
 * follows without a jump.
 */
export function WrappedGate({
  kind,
  copy,
  locale,
  onSignIn,
  onOtherEmail,
  onRetry,
}: {
  kind: GateKind
  copy: WrappedContent
  locale: Locale
  onSignIn?: () => void
  onOtherEmail?: () => void
  onRetry?: () => void
}) {
  const scope = useRef<HTMLDivElement>(null)
  useEntrance(scope)
  const year = WRAPPED_YEAR
  const g = copy.gate
  const events = (
    <a href={localizedPath(locale, "/events")} className={buttonClass}>
      {g.eventsCta}
    </a>
  )
  const screen = {
    signedOut: {
      title: fill(g.signedOutTitle, { year }),
      body: g.signedOutLead,
      action: (
        <button type="button" onClick={onSignIn} className={buttonClass}>
          {g.signInCta}
        </button>
      ),
      hint: g.signedOutHint,
    },
    loading: {
      title: fill(g.signedOutTitle, { year }),
      body: g.loading,
      action: null,
      hint: null,
    },
    notFound: {
      title: g.notFoundTitle,
      body: g.notFoundBody,
      action: (
        <button type="button" onClick={onOtherEmail} className={buttonClass}>
          {g.otherEmailCta}
        </button>
      ),
      hint: null,
    },
    noEvents: {
      title: g.noEventsTitle,
      body: fill(g.noEventsBody, { year }),
      action: events,
      hint: null,
    },
    closed: {
      title: fill(g.signedOutTitle, { year }),
      body: g.closedBody,
      action: events,
      hint: null,
    },
    error: {
      title: g.errorTitle,
      body: g.errorBody,
      action: (
        <button type="button" onClick={onRetry} className={buttonClass}>
          {g.retryCta}
        </button>
      ),
      hint: null,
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
          {screen.hint ? (
            <p
              data-enter
              className="mt-[4cqw] max-w-[70cqw] text-[3.2cqw] leading-snug opacity-60"
            >
              {screen.hint}
            </p>
          ) : null}
        </div>
      </Sheet>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[5cqw] pt-[6.6cqw]">
        <FrameLockup />
      </div>
    </StoryFrame>
  )
}
