import { EventPrint } from "@/components/events/event-print"
import { HalftoneLens } from "@/components/halftone/halftone-lens"
import { posterClassName } from "@/components/home/home-styles"
import { EVENT_PAGE_FACTS } from "@/content/event-pages"
import { EVENT_PAGE_PATHS } from "@/lib/event-pages"
import type { EventPageId } from "@/lib/event-pages"
import { cn } from "@/lib/utils"

type EventCoverProps = {
  id: EventPageId
  sizes: string
  className?: string
}

/**
 * What stands for an event in a list: the photo that opens its page or, while
 * it has none, a print on the lilac poster. Decorative: the name goes beside.
 */
function EventCover({ id, sizes, className }: EventCoverProps) {
  const { figure, photos, cover = { text: figure } } = EVENT_PAGE_FACTS[id]
  const photo = photos.at(0)

  if (!photo) {
    return (
      <div
        data-halftone-surface
        className={cn("relative", posterClassName, className)}
      >
        <EventPrint
          print={cover}
          className="absolute inset-[10%] text-center"
        />
      </div>
    )
  }

  return (
    <HalftoneLens
      src={photo.src}
      srcSet={`${EVENT_PAGE_PATHS[id]}/thumb.webp 480w, ${photo.src} ${photo.width}w`}
      alt=""
      width={photo.width}
      height={photo.height}
      focus={photo.focus}
      sizes={sizes}
      className={className}
    />
  )
}

export { EventCover }
