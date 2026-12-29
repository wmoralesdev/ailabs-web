import { photoData } from "@/lib/testimonial"

/** Pixels of the long side: enough for a page or a post. */
const LONG_SIDE = 1080

/**
 * Tried in this order until it is light enough to leave a phone with a bad
 * signal: around 300 KB, counted in the characters of a data URL. Safari's
 * JPEGs are heavier than Chrome's, and a photo full of detail is heavier still.
 */
const QUALITIES = [0.85, 0.7, 0.5]
const LIGHT = 400_000

/**
 * Turns the picture someone picked into a small JPEG, upright and without what
 * the camera wrote in the file, like where it was taken. It rejects when the
 * browser cannot open it, as with an iPhone's HEIC in Chrome.
 */
export async function readPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const { naturalWidth: width, naturalHeight: height } = image
    const scale = Math.min(1, LONG_SIDE / Math.max(width, height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const context = canvas.getContext("2d")
    if (!context) throw new Error("There is no canvas to draw on")
    context.imageSmoothingQuality = "high"
    // What is transparent would come out black.
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    let photo = ""
    for (const quality of QUALITIES) {
      photo = canvas.toDataURL("image/jpeg", quality)
      if (photo.length <= LIGHT) break
    }
    if (!photoData(photo)) throw new Error("The picture came out empty")
    return photo
  } finally {
    URL.revokeObjectURL(url)
  }
}
