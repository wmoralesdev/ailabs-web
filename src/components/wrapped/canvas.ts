import { useEffect, useRef, useSyncExternalStore } from "react"

/**
 * The 2D canvas plumbing every `/wrapped` story prints with: a frame loop
 * that sizes for the pixel ratio, runs only on screen and in a visible tab,
 * tracks pointer ink that melts back, and paints one still frame under
 * reduced motion. No WebGL, like the rest of the site.
 */

export const TAU = Math.PI * 2

export type Pointer = { x: number; y: number; ink: number }

export type Frame = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  /** Seconds the canvas has been drawing (paused while off screen). */
  t: number
  pointer: Pointer
  /** Changes on every resize, so cached rasters know to rebuild. */
  size: number
  reduced: boolean
}

const motionQuery = "(prefers-reduced-motion: reduce)"
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(motionQuery)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false
  )
}

export function useCanvasLoop(
  paint: (frame: Frame) => void,
  { still = 6 }: { still?: number } = {}
) {
  const ref = useRef<HTMLCanvasElement>(null)
  const paintRef = useRef(paint)
  paintRef.current = paint

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = window.matchMedia(motionQuery).matches
    const pointer: Pointer = { x: -1e4, y: -1e4, ink: 0 }
    let w = 0
    let h = 0
    let size = 0
    let raf = 0
    let t = 0
    let last = 0
    let visible = true

    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      t += dt
      pointer.ink *= Math.pow(0.05, dt)
      if (w > 0 && h > 0) {
        paintRef.current({
          ctx,
          w,
          h,
          t: reduced ? still : t,
          pointer,
          size,
          reduced,
        })
      }
      if (!reduced && visible && !document.hidden) {
        raf = requestAnimationFrame(frame)
      } else {
        last = 0
      }
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = rect.width
      h = rect.height
      size += 1
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      kick()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) kick()
    })
    io.observe(canvas)
    const host =
      canvas.closest<HTMLElement>("[data-wrapped-frame]") ??
      canvas.parentElement
    const move = (e: PointerEvent) => {
      if (reduced) return
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.ink = Math.min(1, pointer.ink + 0.14)
      kick()
    }
    host?.addEventListener("pointermove", move)
    const onVisibility = () => {
      if (!document.hidden) kick()
    }
    document.addEventListener("visibilitychange", onVisibility)
    // Rasters wait on the display faces; repaint whenever more arrive.
    const onFonts = () => {
      size += 1
      kick()
    }
    void document.fonts.ready.then(onFonts)
    document.fonts.addEventListener("loadingdone", onFonts)
    resize()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host?.removeEventListener("pointermove", move)
      document.removeEventListener("visibilitychange", onVisibility)
      document.fonts.removeEventListener("loadingdone", onFonts)
    }
  }, [still])

  return ref
}

/* ---------- drawing helpers ---------- */

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const smooth = (x: number, a = 0, b = 1) => {
  const k = clamp((x - a) / (b - a))
  return k * k * (3 - 2 * k)
}
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 4)

/** A stable pseudo-random number in [0, 1) for a dot and a salt. */
export const hash = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function dot(path: Path2D, x: number, y: number, r: number) {
  if (r < 0.25) return
  path.moveTo(x + r, y)
  path.arc(x, y, r, 0, TAU)
}

export const paths = (n: number) =>
  Array.from({ length: n }, () => new Path2D())

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/** `n` colours spread evenly along the hex stops. */
export function ramp(stops: ReadonlyArray<string>, n: number): string[] {
  const channels = stops.map(rgb)
  return Array.from({ length: n }, (_, i) => {
    const at = (i / Math.max(1, n - 1)) * (stops.length - 1)
    const lo = Math.min(stops.length - 2, Math.floor(at))
    const k = at - lo
    const [r, g, b] = channels[lo].map((v, c) =>
      Math.round(v + (channels[lo + 1][c] - v) * k)
    )
    return `rgb(${r} ${g} ${b})`
  })
}
