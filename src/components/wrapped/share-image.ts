import {
  busiestMonth,
  fill,
  hasMonth,
  identityOf,
  summaryFigures,
} from "./data"
import type { StoryProps } from "./player"
import { paintRule, yearDots } from "./shapes"
import {
  CQ,
  STILL_H,
  STILL_W,
  composeStill,
  loadImage,
  loadStillFonts,
} from "./still"
import type { StillItem } from "./still"
import { PALETTE } from "./waves"

/**
 * The summary as a still: the same stack as the summary story (who, the
 * year in dots, the ledger), set on a 432 by 768 sheet. `renderSummary`
 * draws it two and a half times over as the 1080 by 1920 PNG people share,
 * with the lockup on top; the money stays out.
 */

const SCALE = 2.5

export function summaryStill({ data, copy, f }: StoryProps): StillItem[] {
  const s = copy.summary
  const palette = PALETTE.cover
  const identity = identityOf(data, copy)
  const byline = identity
    ? data.name
      ? fill(s.byline, { name: data.name, year: data.year })
      : fill(s.bylineAnon, { year: data.year })
    : data.name
  const dots = yearDots(data)
  const rule: StillItem = {
    kind: "print",
    h: 8,
    gap: 0,
    prints: [{ paint: paintRule, snap: true, soft: 0.3 }],
  }
  const items: StillItem[] = []
  if (byline) {
    items.push({
      kind: "text",
      text: byline,
      face: "accent",
      size: 4.4 * CQ,
      line: 5.4 * CQ,
      color: palette.text,
      alpha: 0.85,
    })
  }
  items.push(
    {
      kind: "text",
      text: identity ?? fill(s.title, { year: data.year }),
      face: "display",
      weight: 700,
      size: 9.6 * CQ,
      line: 9.8 * CQ,
      tracking: -0.05,
      color: "#fff",
      gap: 2 * CQ,
    },
    {
      kind: "print",
      h: dots.height * CQ,
      gap: 6 * CQ,
      prints: [
        { paint: dots.paint, soft: 0.4 },
        { paint: dots.glow, soft: 1.8 },
      ],
    },
    {
      kind: "spread",
      h: 4.4 * CQ,
      gap: 1.6 * CQ,
      texts: Array.from({ length: 12 }, (_, m) => f.monthLetter(m)),
      lit: hasMonth(data) ? busiestMonth(data)?.month : undefined,
      type: { face: "accent", size: 3.6 * CQ, color: palette.text },
    },
    { ...rule, gap: 5 * CQ },
    ...summaryFigures(data, copy, f).map((fig, i): StillItem => ({
      kind: "pair",
      h: 8.6 * CQ,
      gap: i === 0 ? 1.4 * CQ : 0,
      left: fig.label,
      right: fig.value,
      l: { face: "accent", size: 4 * CQ, color: palette.text, alpha: 0.85 },
      r: {
        face: "display",
        weight: 700,
        size: 6 * CQ,
        tracking: -0.04,
        color: "#fff",
      },
    })),
    { ...rule, gap: 1.4 * CQ },
    {
      kind: "text",
      text: s.footer,
      face: "accent",
      size: 3.6 * CQ,
      color: palette.text,
      alpha: 0.7,
      gap: 5 * CQ,
    }
  )
  return items
}

export async function renderSummary(props: StoryProps): Promise<Blob> {
  await loadStillFonts()
  const lockup = await loadImage("/brand/ailabs-light.svg").catch(() => null)

  const canvas = document.createElement("canvas")
  canvas.width = STILL_W * SCALE
  canvas.height = STILL_H * SCALE
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("No 2D canvas")
  ctx.scale(SCALE, SCALE)
  composeStill(ctx, PALETTE.cover, summaryStill(props))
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
