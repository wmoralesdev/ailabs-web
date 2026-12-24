import { HalftoneFigure } from "@/components/halftone/halftone-figure"
import type { EventPrint as EventPrintFact } from "@/content/event-pages"
import { halftoneGlyphs } from "@/lib/halftone-glyphs"

type EventPrintProps = {
  print: EventPrintFact
  className?: string
}

/** What `event-pages.ts` asks to print, as live halftone. */
function EventPrint({ print, className }: EventPrintProps) {
  return (
    <HalftoneFigure
      text={"text" in print ? print.text : undefined}
      glyph={"glyph" in print ? halftoneGlyphs[print.glyph] : undefined}
      className={className}
    />
  )
}

export { EventPrint }
