import type { CSSProperties, ReactNode } from "react"

import { HalftoneCanvas } from "@/components/halftone/halftone-canvas"
import { cn } from "@/lib/utils"

import { FONT } from "./fonts"
import { CELL, PrintStage } from "./print"
import { NIGHT } from "./waves"
import type { Palette } from "./waves"

export const display: CSSProperties = { fontFamily: FONT.unbounded }
/** Plus Jakarta Sans, the site's face: labels, eyebrows, asides. */
export const accent: CSSProperties = {
  fontFamily: FONT.accent,
  fontWeight: 500,
}

/**
 * A story page: night, its printed light and the type on top, centred like
 * a poster. The content sits between the top bar and the share button. A
 * `backdrop` (usually a `PrintStage` with the story's prints) replaces the
 * plain waves; `calm` keeps the waves to the top and the foot.
 */
export function Sheet({
  palette,
  backdrop,
  calm = true,
  className,
  children,
}: {
  palette: Palette
  backdrop?: ReactNode
  calm?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <div
      data-halftone-surface
      className="absolute inset-0 overflow-hidden"
      style={{ background: NIGHT, color: palette.text }}
    >
      {backdrop ?? <PrintStage palette={palette} calm={calm} />}
      {/* A halo of night around the type keeps it legible over the dots. */}
      <div
        className={cn(
          "relative flex h-full flex-col items-center px-[8cqw] pt-[max(21cqw,72px)] pb-[max(21cqw,78px)] text-center [text-shadow:0_0_14px_#09080e,0_0_4px_#09080e]",
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * The waves with the landing hero's mark printed live on the same grid,
 * where the sheet's `data-halftone-slot` sits. For the cover and the
 * screens before the stories.
 */
export function MarkStage({ palette }: { palette: Palette }) {
  return (
    <>
      <PrintStage palette={palette} />
      <HalftoneCanvas
        src="/brand/ailabs-iso-dark.svg"
        cell={CELL}
        rest={0}
        story
        className="absolute inset-0 [--ht-accent:#8f7bff] [--ht-faint:transparent] [--ht-ink:#e4ddff] [--ht-ramp:off]"
      />
    </>
  )
}
