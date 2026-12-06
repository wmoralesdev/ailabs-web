import { FONT } from "./fonts"
import { printStill } from "./print"
import type { Box, Print } from "./print"
import { NIGHT } from "./waves"
import type { Palette } from "./waves"

/**
 * A story set still on a 2D canvas, for images to share and the example
 * stories on the intro. The sheet is 432 by 768 units (a phone's width, so
 * the grid and the prints keep their size) and its content is a stack of
 * items centred between the waves, like a `Sheet`: lines of type, prints
 * in boxes, ledger rows and evenly spread labels.
 */

export const STILL_W = 432
export const STILL_H = 768
/** One container-query unit of the sheet, `1cqw` on screen. */
export const CQ = STILL_W / 100

export type Face = "display" | "accent" | "sans"

const FAMILY: Record<Face, string> = {
  display: FONT.unbounded,
  accent: FONT.accent,
  sans: FONT.sans,
}

type Type = {
  face: Face
  /** Font size, in sheet units. */
  size: number
  weight?: number
  color: string
  alpha?: number
  /** Letter spacing as a share of the size, like `tracking-[-0.05em]`. */
  tracking?: number
}

export type StillItem = { gap?: number } & (
  | ({
      kind: "text"
      text: string
      line?: number
      width?: number
      /** Lines of even length, like `text-balance`. */
      balance?: boolean
    } & Type)
  | {
      kind: "print"
      h: number
      w?: number
      prints: ReadonlyArray<Omit<Print, "slot" | "delay" | "motion">>
      /** Drawn over the dots with the type, in the item's box. */
      draw?: (ctx: CanvasRenderingContext2D, box: Box) => void
    }
  | { kind: "pair"; h: number; left: string; right: string; l: Type; r: Type }
  | { kind: "spread"; h: number; texts: string[]; type: Type; lit?: number }
)

/** The fonts a still needs before it can be set. */
export function loadStillFonts() {
  return Promise.all([
    document.fonts.load(`700 36px ${FONT.unbounded}`),
    document.fonts.load(`800 100px ${FONT.unbounded}`),
    document.fonts.load(`500 16px ${FONT.accent}`),
    document.fonts.load(`600 16px ${FONT.sans}`),
  ])
}

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

export function setType(ctx: CanvasRenderingContext2D, t: Type) {
  ctx.font = `${t.weight ?? 500} ${t.size}px ${FAMILY[t.face]}`
  ctx.fillStyle = t.color
  ctx.globalAlpha = t.alpha ?? 1
  // Older engines lack letter spacing; the type is fine without it.
  if ("letterSpacing" in ctx)
    ctx.letterSpacing = `${(t.tracking ?? 0) * t.size}px`
}

/** Greedy word wrap at the current font. */
export function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number
) {
  const lines: string[] = []
  for (const word of text.split(" ")) {
    const last = lines.at(-1)
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= width)
      lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

/** The fewest lines `wrap` needs, made as even as they go. */
function balanced(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines = wrap(ctx, text, width)
  if (lines.length < 2) return lines
  let lo = width / lines.length
  let hi = width
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2
    if (wrap(ctx, text, mid).length > lines.length) lo = mid
    else hi = mid
  }
  return wrap(ctx, text, hi)
}

/**
 * Sets `items` on a still sheet in `palette`, centred between the waves
 * with `pad` units on each side. The context draws in sheet units.
 */
export function composeStill(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  items: ReadonlyArray<StillItem>,
  { pad = 8 * CQ } = {}
) {
  const inner = STILL_W - pad * 2
  // Measure the stack, wrapping lines of type to the sheet.
  const laid = items.map((item) => {
    if (item.kind !== "text") return { item, lines: [] as string[], h: item.h }
    setType(ctx, item)
    const lines = (item.balance ? balanced : wrap)(
      ctx,
      item.text,
      item.width ?? inner
    )
    return { item, lines, h: lines.length * (item.line ?? item.size * 1.1) }
  })
  const total = laid.reduce((sum, l) => sum + (l.item.gap ?? 0) + l.h, 0)
  let y = (STILL_H - total) / 2
  const placed = laid.map((l) => {
    y += l.item.gap ?? 0
    const top = y
    y += l.h
    return { ...l, top }
  })

  const prints: Array<Omit<Print, "slot"> & { box: Box }> = []
  const boxes = placed.map((p) => {
    if (p.item.kind !== "print") return null
    const w = p.item.w ?? inner
    const box = { x: (STILL_W - w) / 2, y: p.top, w, h: p.h }
    for (const print of p.item.prints) prints.push({ ...print, box })
    return box
  })
  printStill(ctx, STILL_W, STILL_H, palette, prints)

  // A halo of night keeps the type clear of the dots, as on screen.
  ctx.save()
  ctx.shadowColor = NIGHT
  ctx.shadowBlur = 14
  ctx.textBaseline = "top"
  placed.forEach((p, at) => {
    const item = p.item
    const box = boxes[at]
    if (item.kind === "print" && item.draw && box) {
      ctx.save()
      item.draw(ctx, box)
      ctx.restore()
    } else if (item.kind === "text") {
      setType(ctx, item)
      ctx.textAlign = "center"
      const line = item.line ?? item.size * 1.1
      p.lines.forEach((text, i) =>
        ctx.fillText(
          text,
          STILL_W / 2,
          p.top + i * line + (line - item.size) / 2
        )
      )
    } else if (item.kind === "pair") {
      ctx.textBaseline = "alphabetic"
      const base = p.top + p.h * 0.72
      setType(ctx, item.l)
      ctx.textAlign = "left"
      ctx.fillText(item.left, pad, base)
      setType(ctx, item.r)
      ctx.textAlign = "right"
      ctx.fillText(item.right, STILL_W - pad, base)
      ctx.textBaseline = "top"
    } else if (item.kind === "spread") {
      const col = inner / item.texts.length
      ctx.textAlign = "center"
      item.texts.forEach((text, i) => {
        setType(ctx, {
          ...item.type,
          alpha: i === item.lit ? 1 : (item.type.alpha ?? 0.55),
          color: i === item.lit ? "#fff" : item.type.color,
        })
        ctx.fillText(text, pad + col * (i + 0.5), p.top)
      })
    }
  })
  ctx.restore()
  ctx.globalAlpha = 1
}

/** What a still is: its light and the stack set on it. */
export type Still = { palette: Palette; items: StillItem[] }

/** Images a still may print, loaded before any is set. */
export type StillAssets = {
  /** The Ai Labs mark, for the cover. */
  mark: HTMLImageElement | null
  /** The light lockup over every image. */
  lockup: HTMLImageElement | null
}

/** The fonts and images every still needs, loaded once. */
export async function loadStillAssets(): Promise<StillAssets> {
  const [, mark, lockup] = await Promise.all([
    loadStillFonts(),
    loadImage("/brand/ailabs-iso-light.svg").catch(() => null),
    loadImage("/brand/ailabs-light.svg").catch(() => null),
  ])
  return { mark, lockup }
}

/** Images are drawn this many times over the sheet: 1080 by 1920. */
const SCALE = 2.5

/**
 * A still as the PNG people download: 1080 by 1920, the lockup on top as
 * every story shows it.
 */
export function renderStill(
  { palette, items }: Still,
  { lockup }: StillAssets
): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = STILL_W * SCALE
  canvas.height = STILL_H * SCALE
  const ctx = canvas.getContext("2d")
  if (!ctx) return Promise.reject(new Error("No 2D canvas"))
  ctx.scale(SCALE, SCALE)
  composeStill(ctx, palette, items)
  if (lockup) {
    const lh = 22
    const lw = (lockup.naturalWidth / lockup.naturalHeight) * lh
    ctx.drawImage(lockup, (STILL_W - lw) / 2, 40, lw, lh)
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png"
    )
  )
}
