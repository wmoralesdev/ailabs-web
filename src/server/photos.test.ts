// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { deletePhoto, photoLink, putPhoto } from "./photos"

const KEY = "testimonials/7b9f3f0a-6a55-4a83-9c55-1d2b0c1f7a10.jpg"
const ADDRESS = `https://account.r2.cloudflarestorage.com/private-bucket/${KEY}`

const fetched = vi.fn<(request: Request) => Promise<Response>>()

beforeEach(() => {
  vi.stubEnv("R2_ACCOUNT_ID", "account")
  vi.stubEnv("R2_ACCESS_KEY_ID", "key-id")
  vi.stubEnv("R2_SECRET_ACCESS_KEY", "the-secret")
  vi.stubEnv("R2_BUCKET_NAME", "private-bucket")
  vi.stubGlobal("fetch", fetched)
  fetched.mockImplementation(async () => new Response(null, { status: 200 }))
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  fetched.mockReset()
})

describe("the photos in R2", () => {
  it("puts one in the bucket, signed and as a JPEG", async () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])
    await putPhoto(KEY, jpeg)

    const [request] = fetched.mock.calls[0]
    expect(request.method).toBe("PUT")
    expect(request.url).toBe(ADDRESS)
    expect(request.headers.get("content-type")).toBe("image/jpeg")
    expect(request.headers.get("authorization")).toMatch(
      /^AWS4-HMAC-SHA256 Credential=key-id\/\d{8}\/auto\/s3\/aws4_request/
    )
    expect(new Uint8Array(await request.arrayBuffer())).toEqual(jpeg)
  })

  it("deletes one", async () => {
    await deletePhoto(KEY)
    const [request] = fetched.mock.calls[0]
    expect(request.method).toBe("DELETE")
    expect(request.url).toBe(ADDRESS)
  })

  it("fails with a code that says why and nothing else", async () => {
    fetched.mockImplementation(async () => new Response("no", { status: 403 }))
    await expect(putPhoto(KEY, new Uint8Array())).rejects.toMatchObject({
      code: "R2_403",
    })
  })

  it("fails before asking anything when it is not set up", async () => {
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "")
    for (const attempt of [
      () => putPhoto(KEY, new Uint8Array()),
      () => deletePhoto(KEY),
      () => photoLink(KEY),
    ]) {
      await expect(attempt()).rejects.toMatchObject({ code: "R2_UNSET" })
    }
    expect(fetched).not.toHaveBeenCalled()
  })

  it("links to one for an hour, without the secret", async () => {
    const link = new URL(await photoLink(KEY))
    expect(`${link.origin}${link.pathname}`).toBe(ADDRESS)
    expect(link.searchParams.get("X-Amz-Expires")).toBe("3600")
    expect(link.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/)
    expect(link.href).not.toContain("the-secret")
    expect(fetched).not.toHaveBeenCalled()
  })
})
