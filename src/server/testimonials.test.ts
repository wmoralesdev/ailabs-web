// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { testimonialEn } from "@/content/testimonial-en"
import { testimonialEs } from "@/content/testimonial-es"
import type { TestimonialRequest } from "@/lib/testimonial"
import { saveTestimonial } from "./testimonials"

/** One statement as the driver gets it: the text and, apart, its values. */
type Statement = { text: string; values: Array<unknown> }

const { transaction, connect } = vi.hoisted(() => {
  const run =
    vi.fn<
      (statements: Array<Statement>, options?: unknown) => Promise<unknown>
    >()
  const sql = Object.assign(
    (strings: TemplateStringsArray, ...values: Array<unknown>): Statement => ({
      text: strings.join("?").replace(/\s+/g, " "),
      values,
    }),
    { transaction: run }
  )
  return { transaction: run, connect: vi.fn((_url: string) => sql) }
})

vi.mock("@neondatabase/serverless", () => ({ neon: connect }))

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

const request: TestimonialRequest = {
  id: "7b9f3f0a-6a55-4a83-9c55-1d2b0c1f7a10",
  locale: "es",
  event: "otro",
  quote:
    "Fui sin saber programar y salí con un asistente que contesta mis correos.",
  name: "Ana Pérez",
  role: "Gerente de operaciones",
  email: "ana@example.com",
  linkedin: null,
  consent: true,
  asunto: "",
}

/** What arrives over the network does not have to be what the form sends. */
const send = (changes: Record<string, unknown> = {}) =>
  saveTestimonial({ data: { ...request, ...changes } })

/** What the insert answers: whether the email has room, and if it is stored. */
const answers = (row: { by_email: boolean; stored: boolean }) =>
  transaction.mockResolvedValue([[{}], [row]])

const insertion = () => transaction.mock.calls[0][0][1]

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", DATABASE)
  vi.spyOn(console, "error").mockImplementation(() => {})
  answers({ by_email: true, stored: true })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  transaction.mockReset()
  connect.mockClear()
})

describe("saveTestimonial", () => {
  it("stores the cleaned testimonial with the sentence of its language", async () => {
    expect(
      await send({
        name: "  Ana   Pérez\u0000 ",
        email: "Ana@Example.com",
        linkedin: "linkedin.com/in/ana-perez?utm_source=share",
      })
    ).toEqual({ status: "ok" })

    expect(connect).toHaveBeenCalledWith(DATABASE)
    const { values } = insertion()
    for (const value of [
      request.id,
      "es",
      "otro",
      request.quote,
      "Ana Pérez",
      "Gerente de operaciones",
      "ana@example.com",
      "https://www.linkedin.com/in/ana-perez",
      testimonialEs.consent,
    ]) {
      expect(values).toContain(value)
    }
  })

  it("takes the permission from its own copy, not from the request", async () => {
    await send({
      locale: "en",
      consentText: "Pueden hacer lo que quieran con esto",
    })
    const { values } = insertion()
    expect(values).toContain(testimonialEn.consent)
    expect(values.join()).not.toContain("lo que quieran")

    transaction.mockClear()
    // A sentence in place of the box is not a yes.
    expect(await send({ consent: testimonialEs.consent })).toEqual({
      status: "invalid",
      problems: { consent: "missing" },
    })
    expect(transaction).not.toHaveBeenCalled()
  })

  it("keeps the limits and the repeated id in the insert itself", async () => {
    await send()
    const { text, values } = insertion()
    expect(text).toMatch(/insert into testimonials .* from room where/)
    expect(text).toContain("interval '24 hours'")
    expect(text).toContain("interval '1 hour'")
    expect(text).toContain("on conflict (id) do nothing")
    expect(values).toContain(3)
    expect(values).toContain(200)
    // Nothing from the request is ever part of the statement.
    expect(text).not.toContain("Ana")
  })

  it.each([
    [{ by_email: true, stored: true }, "ok"],
    // The fourth try is the third row sent again: it is already there.
    [{ by_email: false, stored: true }, "ok"],
    [{ by_email: false, stored: false }, "limitedByEmail"],
    [{ by_email: true, stored: false }, "limitedByTotal"],
  ])("answers %j with %s", async (row, status) => {
    answers(row)
    expect(await send()).toEqual({ status })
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
    [{ event: "otro-lugar" }, { event: "missing" }],
    [{ email: "ana@example" }, { email: "invalid" }],
    [{ linkedin: "https://example.com/in/ana" }, { linkedin: "invalid" }],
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
    const error = Object.assign(
      new Error(
        `new row violates a constraint: (${request.name}, ${request.email}, ${request.quote})`
      ),
      { code: "23514", detail: `Failing row contains (${request.email})` }
    )
    transaction.mockRejectedValue(error)

    expect(await send()).toEqual({ status: "failed" })

    const logged = vi.mocked(console.error).mock.calls
    expect(logged).toHaveLength(1)
    const text = logged[0].map(String).join(" ")
    expect(text).toContain("23514")
    for (const secret of [
      request.name,
      request.email,
      request.quote,
      "secret",
      "violates",
    ]) {
      expect(text).not.toContain(secret)
    }
  })

  it("does not wait for the database forever", async () => {
    await send()
    expect(transaction.mock.calls[0][1]).toEqual({
      fetchOptions: { signal: expect.any(AbortSignal) },
    })
  })
})
