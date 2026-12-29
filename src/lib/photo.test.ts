import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { readPhoto } from "./photo"

const file = new File(["what the phone saved"], "foto.jpg")

/** The JPEG that comes out at each quality, with this many characters. */
const jpeg = (length: number) =>
  "data:image/jpeg;base64,/9j/".padEnd(length, "A")

// jsdom neither opens pictures nor draws them.
const decode = vi.fn<() => Promise<void>>()
const encode = vi.fn<(canvas: HTMLCanvasElement, quality?: number) => string>()
const letGo = vi.fn()

beforeEach(() => {
  decode.mockResolvedValue()
  encode.mockReturnValue(jpeg(90_000))
  vi.stubGlobal(
    "Image",
    class {
      naturalWidth = 3000
      naturalHeight = 4000
      decode = decode
    }
  )
  vi.stubGlobal("URL", {
    createObjectURL: () => "blob:foto",
    revokeObjectURL: letGo,
  })
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    fillRect: vi.fn(),
    drawImage: vi.fn(),
  } as never)
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(
    function (this: HTMLCanvasElement, _type, quality) {
      return encode(this, quality)
    }
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe("readPhoto", () => {
  it("makes it small and keeps its shape", async () => {
    await expect(readPhoto(file)).resolves.toBe(jpeg(90_000))
    const [[canvas]] = encode.mock.calls
    expect([canvas.width, canvas.height]).toEqual([810, 1080])
    expect(letGo).toHaveBeenCalledWith("blob:foto")
  })

  it("lowers the quality only until it is light enough", async () => {
    encode.mockReturnValueOnce(jpeg(725_000)).mockReturnValueOnce(jpeg(317_000))
    await expect(readPhoto(file)).resolves.toBe(jpeg(317_000))
    expect(encode.mock.calls.map(([, quality]) => quality)).toEqual([0.85, 0.7])
  })

  it("rejects a picture the browser cannot open", async () => {
    decode.mockRejectedValue(new Error("HEIC"))
    await expect(readPhoto(file)).rejects.toThrow("HEIC")
    expect(letGo).toHaveBeenCalledWith("blob:foto")
  })

  it("rejects a canvas that came out empty", async () => {
    // What Safari answers when it runs out of memory for canvases.
    encode.mockReturnValue("data:,")
    await expect(readPhoto(file)).rejects.toThrow()
  })
})
