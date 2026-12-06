import { useEffect, useState } from "react"
import type { RefObject } from "react"
import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"

import { useReducedMotion } from "./canvas"

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP)
  // Not every story has words or entering blocks; an empty selector is fine.
  gsap.config({ nullTargetWarn: false })
}

/**
 * Entrances shared by the concepts. Each story mounts fresh when it opens,
 * so its entrance plays every time. Content is rendered visible on the
 * server and only hidden by the tween itself, so a failed script leaves it
 * readable.
 */
export function useEntrance(
  scope: RefObject<HTMLElement | null>,
  build?: (tl: gsap.core.Timeline) => void
) {
  const reduced = useReducedMotion()
  useGSAP(
    () => {
      if (reduced) return
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } })
      tl.from("[data-word] > span", {
        yPercent: 110,
        duration: 1,
        stagger: 0.06,
      })
      tl.from(
        "[data-enter]",
        { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.1 },
        0.25
      )
      build?.(tl)
    },
    // Hydration reads motion as allowed; if the visitor turns out to prefer
    // less, the entrance already started is reverted so nothing stays hidden.
    { scope, dependencies: [reduced], revertOnUpdate: true }
  )
}

/** A headline whose words rise one by one out of a mask. */
export function Words({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const words = text.split(" ")
  return (
    <span className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          data-word
          className="inline-block overflow-hidden pb-[0.08em] align-top"
        >
          <span className="inline-block">
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        </span>
      ))}
    </span>
  )
}

/** A number that runs up to its value once, after `delay` seconds. */
export function useCountUp(
  target: number,
  { duration = 1.6, delay = 0.4 } = {}
) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(target)
  useEffect(() => {
    if (reduced) {
      setValue(target)
      return
    }
    const box = { v: 0 }
    setValue(0)
    const tween = gsap.to(box, {
      v: target,
      duration,
      delay,
      ease: "power3.out",
      onUpdate: () => setValue(Math.round(box.v)),
    })
    return () => {
      tween.kill()
    }
  }, [target, duration, delay, reduced])
  return value
}
