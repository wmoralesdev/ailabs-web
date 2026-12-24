import { useState } from "react"

import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import { Reveal } from "@/components/halftone/reveal"
import {
  homeHeadingClassName,
  homeShellClassName,
  posterClassName,
} from "@/components/home/home-styles"
import type { EventPageContent } from "@/content"
import { cn } from "@/lib/utils"

type EventAnswersProps = {
  answers: NonNullable<EventPageContent["answers"]>
  /** Percentages, in the order of the labels. */
  shares: ReadonlyArray<number>
}

const dotsClassName =
  "h-5 bg-[radial-gradient(circle,var(--dot)_var(--dot-r),transparent_calc(var(--dot-r)+0.8px))] bg-size-[10px_10px]"

/** One share of the answers: small dots for everyone, full ones for the yes. */
function DotBar({ share }: { share: number }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        dotsClassName,
        "relative mt-3 w-[round(down,100%,10px)] [--dot-r:0.9px] [--dot:color-mix(in_srgb,var(--ink)_45%,transparent)]"
      )}
    >
      <div
        className={cn(
          dotsClassName,
          "absolute inset-y-0 left-0 [--dot-r:3.5px] [--dot:var(--purple-ink)]"
        )}
        // Whole dots where the browser can round; `right` covers the rest.
        style={{ right: `${100 - share}%`, width: `round(${share}%, 10px)` }}
      />
    </div>
  )
}

/**
 * What people answered when they signed up: a bar of dots for each answer and,
 * from `lg`, the first one printed on a poster that follows the pointer.
 */
function EventAnswers({ answers, shares }: EventAnswersProps) {
  const [current, setCurrent] = useState(0)

  return (
    <Reveal as="section" aria-labelledby="event-answers">
      <div
        className={cn(
          homeShellClassName,
          "grid gap-10 lg:grid-cols-12 lg:gap-8"
        )}
      >
        <div data-reveal className="flex flex-col lg:col-span-5">
          <h2 id="event-answers" className={homeHeadingClassName}>
            {answers.title}
          </h2>
          <p className="mt-5 max-w-[40ch] text-body text-muted-foreground">
            {answers.note}
          </p>
          <div
            aria-hidden="true"
            data-halftone-surface
            className={cn(
              posterClassName,
              "mt-8 flex flex-1 flex-col gap-5 rounded-3xl p-6 max-lg:hidden lg:rounded-3xl"
            )}
          >
            <HalftoneFigure
              text={`${shares[current]}%`}
              className="min-h-32 flex-1"
            />
            <p className="display text-[clamp(1.375rem,1.1rem+0.8vw,1.75rem)]">
              {answers.labels[current]}
            </p>
          </div>
        </div>
        <ul className="flex flex-col gap-7 lg:col-span-6 lg:col-start-7">
          {answers.labels.map((label, index) => (
            <li
              key={label}
              data-reveal
              onPointerEnter={() => setCurrent(index)}
            >
              <p className="flex items-baseline justify-between gap-6">
                <span className="text-[1.125rem] leading-snug font-semibold">
                  {label}
                </span>
                <span className="display text-[1.625rem]">
                  {shares[index]}%
                </span>
              </p>
              <DotBar share={shares[index]} />
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}

export { EventAnswers }
