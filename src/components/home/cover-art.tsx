import entranceTallAv1 from "@/assets/cover/entrance-tall.av1.mp4"
import entranceTall from "@/assets/cover/entrance-tall.mp4"
import entranceWideAv1 from "@/assets/cover/entrance.av1.mp4"
import entranceWide from "@/assets/cover/entrance.mp4"
import loopTallAv1 from "@/assets/cover/loop-tall.av1.mp4"
import loopTall from "@/assets/cover/loop-tall.mp4"
import loopWideAv1 from "@/assets/cover/loop.av1.mp4"
import loopWide from "@/assets/cover/loop.mp4"
import stillTall from "@/assets/cover/still-tall.webp"
import stillWide from "@/assets/cover/still.webp"

type CoverArtProps = {
  /**
   * Opens on the loop, without the entrance: the pages' covers. The art pours
   * in only on the home.
   */
  settled?: boolean
}

/**
 * The liquid art of the covers: a still and two videos with no source. The
 * script (`startCover`) picks the file, so nothing plays under reduced motion
 * or with data saving on.
 */
function CoverArt({ settled = false }: CoverArtProps) {
  return (
    <div
      className="cover-art"
      aria-hidden="true"
      {...(settled ? { "data-settled": "" } : {})}
      suppressHydrationWarning
    >
      <picture>
        <source media="(max-aspect-ratio: 3/4)" srcSet={stillTall} />
        <img src={stillWide} alt="" />
      </picture>
      <video
        className="cover-loop"
        data-wide={loopWide}
        data-wide-av1={loopWideAv1}
        data-tall={loopTall}
        data-tall-av1={loopTallAv1}
        muted
        loop
        playsInline
        disablePictureInPicture
        tabIndex={-1}
        suppressHydrationWarning
      />
      <video
        className="cover-entrance"
        {...(settled
          ? {}
          : {
              "data-wide": entranceWide,
              "data-wide-av1": entranceWideAv1,
              "data-tall": entranceTall,
              "data-tall-av1": entranceTallAv1,
            })}
        muted
        playsInline
        disablePictureInPicture
        tabIndex={-1}
        suppressHydrationWarning
      />
    </div>
  )
}

export { CoverArt }
