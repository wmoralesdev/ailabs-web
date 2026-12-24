/**
 * A picture for `HalftoneFigure`, as SVG path data in its own box. It is read
 * on some 26 rows of dots, so its shapes are big and its lines thick, and it
 * reaches the edges of the box: `cut` is what is taken out of the rest.
 */
export type HalftoneGlyph = {
  box: readonly [width: number, height: number]
  fill?: string
  line?: string
  /** In units of the box; 3 by default. */
  lineWidth?: number
  cut?: string
}

/** A circle as path data. */
const disc = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

/** A rectangle with round corners as path data. */
const slab = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`

export const halftoneGlyphs = {
  /** A message from the AI: the four-point star that stands for it. */
  chat: {
    box: [30, 24],
    fill: `${slab(0, 0, 30, 19, 6)}M5 16h11L5.5 24Z`,
    cut: "M15 1.8Q16.4 8.1 22.7 9.5Q16.4 10.9 15 17.2Q13.6 10.9 7.3 9.5Q13.6 8.1 15 1.8Z",
  },
  /** Results that go up. */
  bars: {
    box: [35, 24],
    fill: `${slab(0, 15.5, 7, 8.5, 1.8)}${slab(9.33, 10.5, 7, 13.5, 1.8)}${slab(18.66, 5.5, 7, 18.5, 1.8)}${slab(28, 0, 7, 24, 1.8)}`,
  },
  eye: {
    box: [40, 24],
    line: "M2 12Q20 -7.6 38 12Q20 31.6 2 12Z",
    lineWidth: 3.6,
    fill: disc(20, 12, 5),
  },
  /** A cup of coffee with its steam. */
  cup: {
    box: [27, 24],
    fill: "M0 8.5h20v8.5a7 7 0 0 1 -7 7h-6a7 7 0 0 1 -7 -7Z",
    line: "M20.5 11.2h1.6a3.4 3.4 0 0 1 0 6.8h-2.6M5 1.4q1.6 1.5 0 3.6M10.5 1.4q1.6 1.5 0 3.6M16 1.4q1.6 1.5 0 3.6",
    lineWidth: 2.5,
  },
  /** A cut stone: value. */
  gem: {
    box: [30, 24],
    fill: "M7 0H23L30 8.4L15 24L0 8.4Z",
    cut: "M0 7.5H30V9.1H0ZM9.3 8.4H11.1L13.7 17H11.9ZM20.7 8.4H18.9L16.3 17H18.1Z",
  },
  mic: {
    box: [19, 24],
    fill: slab(5, 0, 9, 13.5, 4.5),
    line: "M1.5 9.5a8 8 0 0 0 16 0M9.5 17.7V22M5 22.5h9",
    lineWidth: 2.8,
  },
  laptop: {
    box: [34, 24],
    fill: "M7.5 0h19a3 3 0 0 1 3 3v14h-25V3a3 3 0 0 1 3 -3ZM0 19.4h34v1.4a3.2 3.2 0 0 1 -3.2 3.2H3.2A3.2 3.2 0 0 1 0 20.8Z",
    cut: slab(8, 3.4, 18, 10.4, 0.8),
  },
  /** First place. */
  trophy: {
    box: [26, 24],
    fill: "M6 0h14v7a7 7 0 0 1 -14 0ZM11 13h4v6h-4ZM6.5 19h13a1.6 1.6 0 0 1 1.6 1.6V24h-16.2v-3.4A1.6 1.6 0 0 1 6.5 19Z",
    line: "M5.5 3H1.4v1.6a5 5 0 0 0 4.6 5M20.5 3h4.1v1.6a5 5 0 0 1 -4.6 5",
    lineWidth: 2.4,
  },
  /** Any app at all. */
  tiles: {
    box: [24, 24],
    fill: `${slab(0, 0, 10.6, 10.6, 2.8)}${slab(13.4, 0, 10.6, 10.6, 2.8)}${slab(0, 13.4, 10.6, 10.6, 2.8)}${disc(18.7, 18.7, 5.3)}`,
  },
  /** A demo on the screen. */
  screen: {
    box: [34, 24],
    fill: `${slab(0, 0, 34, 19, 3)}M11 21.4h12a1.3 1.3 0 0 1 0 2.6H11a1.3 1.3 0 0 1 0 -2.6Z`,
    cut: "M13.5 4.6L23.5 9.5L13.5 14.4Z",
  },
} satisfies Record<string, HalftoneGlyph>

export type HalftoneGlyphName = keyof typeof halftoneGlyphs
