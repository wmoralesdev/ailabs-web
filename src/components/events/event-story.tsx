import { EventPrint } from "@/components/events/event-print"
import { HalftoneLens } from "@/components/halftone/halftone-lens"
import { Reveal } from "@/components/halftone/reveal"
import {
  homeHeadingClassName,
  homeShellClassName,
  posterClassName,
} from "@/components/home/home-styles"
import type { EventPageContent } from "@/content"
import type { EventPageFacts, EventPagePhoto } from "@/content/event-pages"
import { cn } from "@/lib/utils"

type EventPhoto = EventPagePhoto & { alt: string }

type EventStoryProps = {
  page: Pick<EventPageContent, "storyTitle" | "story">
  /** What stands over each part. */
  art: EventPageFacts["story"]
  photos: ReadonlyArray<EventPhoto>
  /** Photos that close the story. */
  rest: ReadonlyArray<EventPhoto>
}

/** Splits the photos in rows, each about two landscape photos wide. */
function galleryRows(photos: ReadonlyArray<EventPhoto>) {
  const rows: Array<Array<EventPhoto>> = []
  let width = Infinity
  for (const photo of photos) {
    if (width >= 2.5) {
      rows.push([])
      width = 0
    }
    rows[rows.length - 1].push(photo)
    width += photo.width / photo.height
  }
  return rows
}

/**
 * From `md` each row shares its width by proportion, so its photos end up the
 * same height; on a phone they stack.
 */
function Gallery({ photos }: { photos: ReadonlyArray<EventPhoto> }) {
  return (
    <div className="mt-12 flex flex-col gap-4 md:mt-16">
      {galleryRows(photos).map((row) => (
        <div
          key={row[0].src}
          data-reveal
          className="flex flex-col gap-4 md:flex-row"
        >
          {row.map((photo) => (
            <HalftoneLens
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              focus={photo.focus}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="max-h-[30rem] rounded-2xl md:max-h-[36rem] md:basis-0"
              style={{
                aspectRatio: `${photo.width} / ${photo.height}`,
                flexGrow: photo.width / photo.height,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * How the event went, in three parts: each one under a photo of it or, when
 * there is none, under a print on the lilac poster. The other photos follow.
 */
function EventStory({ page, art, photos, rest }: EventStoryProps) {
  return (
    <Reveal
      as="section"
      aria-labelledby="event-story"
      className="section-y bg-surface"
    >
      <div className={homeShellClassName}>
        <h2 id="event-story" data-reveal className={homeHeadingClassName}>
          {page.storyTitle}
        </h2>
        <ul className="mt-12 grid gap-x-4 gap-y-12 md:mt-16 md:grid-cols-3">
          {page.story.map((block, index) => {
            const item = art[index]
            return (
              <li key={block.title} data-reveal>
                {typeof item === "number" ? (
                  <HalftoneLens
                    src={photos[item].src}
                    alt={photos[item].alt}
                    width={photos[item].width}
                    height={photos[item].height}
                    focus={photos[item].focus}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="aspect-[4/3] rounded-2xl"
                  />
                ) : (
                  <div
                    data-halftone-surface
                    className={cn(
                      posterClassName,
                      "aspect-[4/3] rounded-2xl p-[11%] lg:rounded-2xl"
                    )}
                  >
                    <EventPrint
                      print={item}
                      className="size-full text-center"
                    />
                  </div>
                )}
                <h3 className="display mt-6 text-[clamp(1.5rem,1.2rem+0.9vw,2rem)]">
                  {block.title}
                </h3>
                <p className="mt-3 max-w-[40ch] text-body text-pretty text-muted-foreground">
                  {block.body}
                </p>
              </li>
            )
          })}
        </ul>
        {rest.length > 0 ? <Gallery photos={rest} /> : null}
      </div>
    </Reveal>
  )
}

export { EventStory }
export type { EventPhoto }
