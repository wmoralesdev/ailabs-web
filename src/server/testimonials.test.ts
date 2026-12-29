// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { testimonialEn } from "@/content/testimonial-en"
import { testimonialEs } from "@/content/testimonial-es"
import type { TestimonialRequest } from "@/lib/testimonial"
import { deletePhoto, putPhoto } from "@/server/photos"
import { saveTestimonial } from "./testimonials"

const { query, connect } = vi.hoisted(() => {
  /** One statement as the driver gets it: the text and, apart, its values. */
  const run =
    vi.fn<(text: string, values: Array<unknown>) => Promise<unknown>>()
  const sql = (strings: TemplateStringsArray, ...values: Array<unknown>) =>
    run(strings.join("?").replace(/\s+/g, " "), values)
  return {
    query: run,
    connect: vi.fn((_url: string, _options?: unknown) => sql),
  }
})

vi.mock("@neondatabase/serverless", () => ({ neon: connect }))
vi.mock("@/server/photos", () => ({ putPhoto: vi.fn(), deletePhoto: vi.fn() }))

// Without the build there is no server call: it validates and runs here.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    validator: (validate: (data: unknown) => unknown) => ({
      handler:
        (run: (context: { data: unknown }) => Promise<unknown>) =>
        async ({ data }: { data: unknown }) =>
          run({ data: validate(data) }),
    }),
  }),
}))

const DATABASE = "postgres://user:secret@db.example.com/test"
const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRg=="

const request: TestimonialRequest = {
  id: "7b9f3f0a-6a55-4a83-9c55-1d2b0c1f7a10",
  locale: "es",
  quote: "Hoy contesto cotizaciones en diez minutos.",
  name: "Ana Pérez",
  role: "Gerente de operaciones",
  photo: null,
  consent: true,
  asunto: "",
}
const KEY = `testimonials/${request.id}.jpg`

/** What arrives over the network does not have to be what the form sends. */
const send = (changes: Record<string, unknown> = {}) =>
  saveTestimonial({ data: { ...request, ...changes } })

/** What the insert answers: if the row is there, and if it had a photo. */
const answers = (row: { stored: boolean; had_photo: boolean }) =>
  query.mockImplementation(async (text) =>
    text.includes("insert into") ? [row] : []
  )

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", DATABASE)
  vi.spyOn(console, "error").mockImplementation(() => {})
  answers({ stored: true, had_photo: false })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  query.mockReset()
  connect.mockClear()
  vi.mocked(putPhoto).mockReset()
  vi.mocked(deletePhoto).mockReset()
})

describe("saveTestimonial", () => {
  it("stores the cleaned testimonial with the sentence of its language", async () => {
    expect(await send({ name: "  Ana   Pérez\u0000 " })).toEqual({
      status: "ok",
    })

    expect(connect.mock.calls[0][0]).toBe(DATABASE)
    expect(query).toHaveBeenCalledTimes(1)
    const [, values] = query.mock.calls[0]
    for (const value of [
      request.id,
      "es",
      request.quote,
      "Ana Pérez",
      "Gerente de operaciones",
      testimonialEs.consent,
    ]) {
      expect(values).toContain(value)
    }
    expect(putPhoto).not.toHaveBeenCalled()
  })

  it("takes the permission from its own copy, not from the request", async () => {
    await send({
      locale: "en",
      consentText: "Pueden hacer lo que quieran con esto",
    })
    const [, values] = query.mock.calls[0]
    expect(values).toContain(testimonialEn.consent)
    expect(values.join()).not.toContain("lo que quieran")

    query.mockClear()
    // A sentence in place of the box is not a yes.
    expect(await send({ consent: testimonialEs.consent })).toEqual({
      status: "invalid",
      problems: { consent: "missing" },
    })
    expect(query).not.toHaveBeenCalled()
  })

  it("keeps the limit and the repeated id in the insert itself", async () => {
    await send()
    const [text, values] = query.mock.calls[0]
    expect(text).toContain("interval '1 hour'")
    expect(text).toContain("on conflict (id) do nothing")
    expect(values).toContain(200)
    // Nothing from the request is ever part of the statement.
    expect(text).not.toContain("Ana")
  })

  it("says when there are too many, and uploads nothing", async () => {
    answers({ stored: false, had_photo: false })
    expect(await send({ photo: PHOTO })).toEqual({ status: "limited" })
    expect(putPhoto).not.toHaveBeenCalled()
  })

  it("tells a bot that it worked and stores nothing", async () => {
    expect(await send({ asunto: "Oferta" })).toEqual({ status: "ok" })
    // Even when the rest is wrong: nothing teaches it what to change.
    expect(await send({ asunto: "Oferta", quote: "" })).toEqual({
      status: "ok",
    })
    expect(connect).not.toHaveBeenCalled()
  })

  it.each([
    [{ consent: false }, { consent: "missing" }],
    [{ quote: "Muy bueno" }, { quote: "short" }],
    [{ quote: "a".repeat(161) }, { quote: "long" }],
    [
      { name: null, role: ["x"] },
      { name: "missing", role: "missing" },
    ],
  ])("refuses %j and stores nothing", async (changes, problems) => {
    expect(await send(changes)).toEqual({ status: "invalid", problems })
    expect(connect).not.toHaveBeenCalled()
  })

  it.each([
    { id: undefined },
    { id: "1" },
    { id: "../otro/lugar" },
    { id: `${request.id}'; drop table testimonials; --` },
    { locale: "fr" },
    { locale: undefined },
  ])("fails with %j and stores nothing", async (changes) => {
    expect(await send(changes)).toEqual({ status: "failed" })
    expect(connect).not.toHaveBeenCalled()
  })

  it("answers whatever else arrives without breaking", async () => {
    for (const data of [undefined, null, "hola", 7, []]) {
      const answer = await saveTestimonial({
        data: data as unknown as TestimonialRequest,
      })
      expect(answer.status).toBe("invalid")
    }
    expect(connect).not.toHaveBeenCalled()
  })

  it("says it cannot receive them without a database", async () => {
    vi.stubEnv("DATABASE_URL", "")
    expect(await send()).toEqual({ status: "unavailable" })
    expect(connect).not.toHaveBeenCalled()
  })

  it("keeps the error and what was written out of the answer and the logs", async () => {
    query.mockRejectedValue(
      Object.assign(
        new Error(`new row violates: (${request.name}, ${request.quote})`),
        { code: "23514", detail: `Failing row contains (${request.name})` }
      )
    )

    expect(await send()).toEqual({ status: "failed" })

    const logged = vi.mocked(console.error).mock.calls
    expect(logged).toHaveLength(1)
    const text = logged[0].map(String).join(" ")
    expect(text).toContain("23514")
    for (const secret of [request.name, request.quote, "secret", "violates"]) {
      expect(text).not.toContain(secret)
    }
  })

  it("does not wait for the database forever", async () => {
    await send()
    expect(connect.mock.calls[0][1]).toEqual({
      fetchOptions: { signal: expect.any(AbortSignal) },
    })
  })
})

describe("the photo", () => {
  it("goes to the bucket under the id, and then to the row", async () => {
    expect(await send({ photo: PHOTO })).toEqual({ status: "ok" })

    const [key, jpeg] = vi.mocked(putPhoto).mock.calls[0]
    expect(key).toBe(KEY)
    expect([...jpeg.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff])
    const [text, values] = query.mock.calls[1]
    expect(text).toContain("update testimonials set photo = ?")
    expect(values).toEqual([KEY, request.id])
  })

  it.each([
    "data:image/png;base64,iVBORw0KGgo=",
    "https://example.com/foto.jpg",
    { url: "x" },
    7,
  ])("is refused before anything is stored when it is %j", async (photo) => {
    expect(await send({ photo })).toEqual({ status: "photo" })
    expect(connect).not.toHaveBeenCalled()
  })

  it("says so when the bucket fails, with the text already stored", async () => {
    vi.mocked(putPhoto).mockRejectedValue(
      Object.assign(new Error("no"), { code: "R2_403" })
    )
    expect(await send({ photo: PHOTO })).toEqual({ status: "photo" })

    // The row never says that it has a photo that is not there.
    expect(query).toHaveBeenCalledTimes(1)
    expect(vi.mocked(console.error).mock.calls[0].join(" ")).toContain("R2_403")
  })

  it("goes away when the retry comes without it", async () => {
    answers({ stored: true, had_photo: true })
    expect(await send()).toEqual({ status: "ok" })
    expect(query.mock.calls[1][0]).toContain("set photo = null")
    expect(deletePhoto).toHaveBeenCalledWith(KEY)
  })
})
