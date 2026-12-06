import { fill, summaryFigures } from "./data"
import { FONT } from "./fonts"
import type { StoryProps } from "./player"
import { paintText, printStill } from "./print"
import type { Box } from "./print"
import { NIGHT, PALETTE } from "./waves"

/**
 * The summary as a 1080 by 1920 PNG for stories and chats. It is laid out
 * like the summary story on a 432 by 768 sheet (the grid and the prints at
 * the same size as on a phone) and drawn two and a half times over: the
 * calm waves, the figures in halftone, the type, the lockup.
 */

const W = 432
const H = 768
const SCALE = 2.5
const PAD = 35

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

/** Greedy word wrap at the current font. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  for (const word of text.split(" ")) {
    const last = lines.at(-1)
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= width)
      lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

function setType(
  ctx: CanvasRenderingContext2D,
  font: string,
  color: string,
  tracking = "0px"
) {
  ctx.font = font
  ctx.fillStyle = color
  // Older engines lack letter spacing; the type is fine without it.
  if ("letterSpacing" in ctx) ctx.letterSpacing = tracking
}

export async function renderSummary({
  data,
  copy,
  f,
}: StoryProps): Promise<Blob> {
  const palette = PALETTE.cover
  await Promise.all([
    document.fonts.load(`700 36px ${FONT.unbounded}`),
    document.fonts.load(`800 100px ${FONT.unbounded}`),
    document.fonts.load(`500 16px ${FONT.accent}`),
  ])
  const lockup = await loadImage("/brand/ailabs-light.svg").catch(() => null)

  const canvas = document.createElement("canvas")
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("No 2D canvas")
  ctx.scale(SCALE, SCALE)

  // Measure the stack first, then centre it between the waves.
  const titleFont = `700 36px ${FONT.unbounded}`
  setType(ctx, titleFont, "#fff", "-1.8px")
  const title = wrap(
    ctx,
    fill(copy.summary.title, { year: data.year }),
    W - PAD * 2
  )
  // One row per figure: the value printed from the left, its label beside.
  const valueW = 233
  const valueH = 82
  const rowGap = 17
  const labelX = PAD + valueW + 17
  const figures = summaryFigures(data, copy, f)
  const rows = valueH * figures.length + rowGap * (figures.length - 1)
  const height = (data.name ? 25 : 0) + title.length * 37 + 35 + rows + 39 + 13
  let y = Math.round((H - height) / 2)

  const nameY = y
  if (data.name) y += 25
  const titleY = y
  y += title.length * 37 + 35
  const boxes: Box[] = figures.map((_, i) => ({
    x: PAD,
    y: y + i * (valueH + rowGap),
    w: valueW,
    h: valueH,
  }))
  const footerY = y + rows + 39

  printStill(
    ctx,
    W,
    H,
    palette,
    figures.map((fig, i) => ({
      box: boxes[i],
      paint: paintText(fig.value, { align: "start" }),
      soft: 0.6,
    }))
  )

  // A halo of night keeps the type clear of the dots, as on screen.
  ctx.shadowColor = NIGHT
  ctx.shadowBlur = 14 * SCALE
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  const accent = (size: number) => `500 ${size}px ${FONT.accent}`
  if (data.name) {
    setType(ctx, accent(18), palette.text)
    ctx.globalAlpha = 0.85
    ctx.fillText(data.name, W / 2, nameY)
    ctx.globalAlpha = 1
  }
  setType(ctx, titleFont, "#fff", "-1.8px")
  title.forEach((line, i) => ctx.fillText(line, W / 2, titleY + i * 37))
  setType(ctx, accent(17.5), palette.text)
  ctx.globalAlpha = 0.9
  ctx.textAlign = "left"
  figures.forEach((fig, i) => {
    const box = boxes[i]
    const lines = wrap(ctx, fig.label, W - PAD - labelX)
    const top = box.y + (valueH - lines.length * 21) / 2
    lines.forEach((line, k) => ctx.fillText(line, labelX, top + k * 21))
  })
  ctx.textAlign = "center"
  ctx.globalAlpha = 0.7
  setType(ctx, accent(15.5), palette.text)
  ctx.fillText(copy.summary.footer, W / 2, footerY)
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
  if (lockup) {
    const lh = 22
    const lw = (lockup.naturalWidth / lockup.naturalHeight) * lh
    ctx.drawImage(lockup, (W - lw) / 2, 40, lw, lh)
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png"
    )
  )
}
