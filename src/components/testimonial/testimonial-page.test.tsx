import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { HalftoneFigureProps } from "@/components/halftone/halftone-figure"
import { testimonialEn } from "@/content/testimonial-en"
import { testimonialEs } from "@/content/testimonial-es"
import type { TestimonialAnswer } from "@/lib/testimonial"
import { saveDraft } from "@/lib/testimonial-draft"
import { saveTestimonial } from "@/server/testimonials"
import { TestimonialPage } from "./testimonial-page"

vi.mock("@/server/testimonials", () => ({ saveTestimonial: vi.fn() }))

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<object>()),
  Link: ({ to, ...props }: { to: string }) => <a href={to} {...props} />,
}))

const { printed } = vi.hoisted(() => ({
  printed: vi.fn<(props: unknown) => void>(),
}))

vi.mock("@/components/halftone/halftone-figure", () => ({
  HalftoneFigure: (props: HalftoneFigureProps) => {
    printed(props)
    return null
  },
}))

const save = vi.mocked(saveTestimonial)
const copy = testimonialEs

const events = [
  { slug: "cursor-hackathon-san-salvador", name: "Cursor Hackathon" },
  { slug: "cafe-cursor-san-salvador", name: "Café Cursor" },
]

const quote =
  "Fui sin saber programar y salí con un asistente que contesta mis correos."

/** What was brought into sight, in order, and how. */
const shown: Array<[Element, unknown]> = []

beforeEach(() => {
  // jsdom has no layout to scroll.
  vi.stubGlobal("scrollTo", vi.fn())
  shown.length = 0
  Element.prototype.scrollIntoView = function (this: Element, how) {
    shown.push([this, how])
  }
  sessionStorage.clear()
  save.mockReset()
  save.mockResolvedValue({ status: "ok" })
  printed.mockClear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const page = (evento?: string) => (
  <TestimonialPage locale="es" copy={copy} events={events} evento={evento} />
)

const field = <T extends HTMLElement = HTMLInputElement>(label: string) =>
  screen.getByLabelText<T>(label)
const eventField = () => field<HTMLSelectElement>(copy.eventLabel)
const quoteField = () => field<HTMLTextAreaElement>(copy.quoteLabel)
const consentBox = () =>
  screen.getByRole<HTMLInputElement>("checkbox", { name: copy.consent })
const button = () =>
  screen.getByRole("button", {
    name: (name) => name === copy.submit || name === copy.submitting,
  })
/** What a screen reader says after the name of a field. */
const notes = (control: HTMLElement) =>
  (control.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => (id && document.getElementById(id)?.textContent) || "")
    .join(" ")
const poster = () => document.querySelector("figure") as HTMLElement
/** Whether the fields answer; while it is being sent they do not. */
const answering = () => quoteField().closest("[inert]") === null

function write(control: HTMLElement, value: string) {
  fireEvent.input(control, { target: { value } })
}

/** Everything but the permission, which each test ticks when it wants it. */
function answer() {
  write(eventField(), "cafe-cursor-san-salvador")
  write(quoteField(), quote)
  write(field(copy.nameLabel), "Ana Pérez")
  write(field(copy.roleLabel), "Gerente de operaciones")
  write(field(copy.emailLabel), "ana@example.com")
}

/** Leaves the server thinking until the test lets it answer. */
function holdAnswer() {
  let release: (answer: TestimonialAnswer) => void = () => {}
  save.mockReturnValueOnce(
    new Promise<TestimonialAnswer>((resolve) => {
      release = resolve
    })
  )
  return (value: TestimonialAnswer) => act(async () => release(value))
}

const sentData = (call: number) => save.mock.calls[call][0].data

describe("sending a testimonial", () => {
  it("sends what was written and thanks the person by name", async () => {
    const user = userEvent.setup()
    render(page())

    await user.selectOptions(eventField(), "Café Cursor")
    await user.type(quoteField(), quote)
    await user.type(field(copy.nameLabel), "  Ana   Pérez ")
    await user.type(field(copy.roleLabel), "Gerente de operaciones")
    await user.type(field(copy.emailLabel), "Ana@Example.com")
    await user.type(field(copy.linkedinLabel), "linkedin.com/in/ana-perez")
    await user.click(consentBox())
    await user.click(button())

    const thanks = await screen.findByRole("heading", { name: "Gracias, Ana" })
    await waitFor(() => expect(thanks).toHaveFocus())
    expect(save).toHaveBeenCalledTimes(1)
    expect(sentData(0)).toEqual({
      id: expect.stringMatching(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
      ),
      locale: "es",
      event: "cafe-cursor-san-salvador",
      quote,
      name: "Ana Pérez",
      role: "Gerente de operaciones",
      email: "ana@example.com",
      linkedin: "https://www.linkedin.com/in/ana-perez",
      consent: true,
      asunto: "",
    })
    expect(screen.getByText("ana@example.com")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: copy.sentCta })).toHaveAttribute(
      "href",
      "/events"
    )
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("keeps the poster as the picture of the confirmation", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(page())
    answer()
    fireEvent.click(consentBox())
    expect(poster()).toHaveAttribute("aria-hidden", "true")

    fireEvent.click(button())
    const thanks = await screen.findByRole("heading", { name: "Gracias, Ana" })

    expect(poster()).not.toHaveAttribute("aria-hidden")
    expect(poster()).toHaveTextContent(quote)
    expect(poster()).toHaveTextContent("Ana Pérez")
    expect(printed.mock.lastCall?.[0]).toMatchObject({ check: true })

    // The effects have run once the title has the focus.
    await waitFor(() => expect(thanks).toHaveFocus())
    act(() => vi.advanceTimersByTime(1500))
    expect(printed.mock.lastCall?.[0]).toMatchObject({ check: false })
  })

  it("says it in English and sends the language of the page", async () => {
    render(<TestimonialPage locale="en" copy={testimonialEn} events={events} />)
    write(screen.getByLabelText(testimonialEn.eventLabel), "empresa")
    write(screen.getByLabelText(testimonialEn.quoteLabel), quote)
    write(screen.getByLabelText(testimonialEn.nameLabel), "Dr. Ana Pérez")
    write(screen.getByLabelText(testimonialEn.roleLabel), "Dentist")
    write(screen.getByLabelText(testimonialEn.emailLabel), "ana@example.com")
    fireEvent.click(screen.getByRole("checkbox"))
    fireEvent.click(screen.getByRole("button", { name: testimonialEn.submit }))

    // Nobody is called "Dr.".
    await screen.findByRole("heading", { name: "Thank you, Dr. Ana Pérez" })
    expect(sentData(0)).toMatchObject({ locale: "en", event: "empresa" })
    expect(
      screen.getByRole("link", { name: testimonialEn.sentCta })
    ).toHaveAttribute("href", "/en/events")
  })

  it("sends a double tap once and says that it is sending", async () => {
    const release = holdAnswer()
    render(page())
    answer()
    fireEvent.click(consentBox())

    // Both taps land before React paints the first one.
    act(() => {
      button().click()
      button().click()
    })

    expect(button()).toHaveTextContent(copy.submitting)
    expect(button()).toHaveAttribute("aria-disabled", "true")
    // The field that had the focus stops answering; it goes on in the button.
    expect(answering()).toBe(false)
    expect(document.activeElement).toBe(button())
    fireEvent.click(button())
    await release({ status: "ok" })

    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(save).toHaveBeenCalledTimes(1)
  })
})

describe("what is wrong", () => {
  it("is named under its own field, and the first one takes the focus", () => {
    render(page())
    fireEvent.click(button())

    expect(save).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(eventField())
    for (const [control, problem] of [
      [eventField(), copy.problems.event],
      [quoteField(), "Escribí al menos 40 caracteres."],
      [field(copy.nameLabel), copy.problems.missing],
      [field(copy.roleLabel), copy.problems.missing],
      [field(copy.emailLabel), copy.problems.missing],
      [consentBox(), copy.problems.consent],
    ] as const) {
      expect(control).toHaveAttribute("aria-invalid", "true")
      expect(notes(control)).toContain(problem)
    }
    // It is optional.
    expect(field(copy.linkedinLabel)).not.toHaveAttribute("aria-invalid")

    // Answering one leaves the others as they were.
    write(field(copy.nameLabel), "Ana")
    expect(field(copy.nameLabel)).not.toHaveAttribute("aria-invalid")
    expect(field(copy.roleLabel)).toHaveAttribute("aria-invalid", "true")
  })

  it("says what to do with an address that is not one", () => {
    render(page())
    answer()
    fireEvent.click(consentBox())
    write(field(copy.emailLabel), "ana@example")
    write(field(copy.linkedinLabel), "instagram.com/ana")
    fireEvent.click(button())

    expect(save).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(field(copy.emailLabel))
    expect(notes(field(copy.emailLabel))).toContain(copy.problems.email)
    expect(notes(field(copy.linkedinLabel))).toContain(copy.problems.linkedin)
  })

  it("can come from the server too", async () => {
    save.mockResolvedValue({
      status: "invalid",
      problems: { role: "long", consent: "missing" },
    })
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())

    await vi.waitFor(() =>
      expect(document.activeElement).toBe(field(copy.roleLabel))
    )
    expect(notes(field(copy.roleLabel))).toContain(
      "Tiene que caber en 100 caracteres."
    )
    expect(quoteField()).toHaveValue(quote)
    expect(button()).toHaveTextContent(copy.submit)
  })

  it("counts the characters while they are written", () => {
    render(page())
    expect(notes(quoteField())).toContain("Entre 40 y 500 caracteres")

    for (const [length, note, wrong] of [
      [5, "5 de 40 como mínimo", false],
      [40, "40 de 500", false],
      [500, "500 de 500", false],
      [501, "501 de 500, recortalo un poco", true],
    ] as const) {
      write(quoteField(), "👏".repeat(length))
      expect(notes(quoteField())).toContain(note)
      expect(quoteField().hasAttribute("aria-invalid")).toBe(wrong)
    }
  })
})

describe("the permission", () => {
  it("is never given for the person", () => {
    const { unmount } = render(page("cafe-cursor-san-salvador"))
    expect(consentBox().checked).toBe(false)
    answer()
    fireEvent.click(consentBox())
    unmount()

    // Not even when the draft comes back after a reload.
    render(page("cafe-cursor-san-salvador"))
    expect(quoteField()).toHaveValue(quote)
    expect(consentBox().checked).toBe(false)

    fireEvent.click(button())
    expect(save).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(consentBox())
    expect(notes(consentBox())).toContain(copy.problems.consent)
  })
})

describe("the draft", () => {
  it("comes back after a reload and goes away once it is sent", async () => {
    const { unmount } = render(page())
    answer()
    write(field(copy.linkedinLabel), "linkedin.com/in/ana-perez")
    unmount()

    const { unmount: leave } = render(page())
    expect(eventField()).toHaveValue("cafe-cursor-san-salvador")
    expect(quoteField()).toHaveValue(quote)
    expect(field(copy.nameLabel)).toHaveValue("Ana Pérez")
    expect(field(copy.roleLabel)).toHaveValue("Gerente de operaciones")
    expect(field(copy.emailLabel)).toHaveValue("ana@example.com")
    expect(field(copy.linkedinLabel)).toHaveValue("linkedin.com/in/ana-perez")
    expect(poster()).toHaveTextContent(quote)

    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    leave()

    render(page())
    expect(quoteField()).toHaveValue("")
    expect(field(copy.emailLabel)).toHaveValue("")
  })

  it("keeps what was typed before the page was ready", () => {
    const container = document.createElement("div")
    document.body.append(container)
    container.innerHTML = renderToString(page())
    const early = container.querySelector("textarea") as HTMLTextAreaElement
    early.value = quote

    const { unmount } = render(page(), { container, hydrate: true })
    expect(quoteField()).toBe(early)
    expect(early).toHaveValue(quote)
    expect(poster()).toHaveTextContent(quote)
    unmount()

    // It is in the draft without another key.
    render(page())
    expect(quoteField()).toHaveValue(quote)
  })

  it("does not write over what was already typed", () => {
    const { unmount } = render(page())
    write(quoteField(), "Un borrador viejo que ya no quiero mandar a nadie.")
    write(field(copy.nameLabel), "Ana Pérez")
    unmount()

    const container = document.createElement("div")
    document.body.append(container)
    container.innerHTML = renderToString(page())
    ;(container.querySelector("textarea") as HTMLTextAreaElement).value = quote
    render(page(), { container, hydrate: true })

    expect(quoteField()).toHaveValue(quote)
    expect(field(copy.nameLabel)).toHaveValue("Ana Pérez")
  })

  it("does not bring back an event that is no longer there", () => {
    saveDraft({ event: "ya-no-esta", quote })
    render(page())
    expect(eventField()).toHaveDisplayValue(copy.eventPlaceholder)
    expect(quoteField()).toHaveValue(quote)
  })

  it("works with the browser's storage off", async () => {
    const off = () => {
      throw new DOMException("The operation is insecure.", "SecurityError")
    }
    vi.stubGlobal("sessionStorage", {
      getItem: off,
      setItem: off,
      removeItem: off,
    })
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
  })
})

describe("the link of an event", () => {
  it("answers the first question", () => {
    render(page("cursor-hackathon-san-salvador"))
    expect(eventField()).toHaveValue("cursor-hackathon-san-salvador")
  })

  it("wins over the draft of another link, and keeps the rest of it", () => {
    const { unmount } = render(page("cursor-hackathon-san-salvador"))
    write(quoteField(), quote)
    unmount()

    render(page("cafe-cursor-san-salvador"))
    expect(eventField()).toHaveValue("cafe-cursor-san-salvador")
    expect(quoteField()).toHaveValue(quote)
  })

  it("is not an answer for the page without it until something is written", () => {
    const { unmount } = render(page("cafe-cursor-san-salvador"))
    unmount()
    const plain = render(page())
    expect(eventField()).toHaveValue("")
    plain.unmount()

    const linked = render(page("cafe-cursor-san-salvador"))
    write(quoteField(), quote)
    linked.unmount()
    const written = render(page())
    expect(eventField()).toHaveValue("cafe-cursor-san-salvador")

    // Deleting it all leaves no draft either.
    write(eventField(), "")
    write(quoteField(), "")
    written.unmount()
    render(page())
    expect(eventField()).toHaveValue("")
  })

  it("does not undo what the person chose instead", () => {
    const { unmount } = render(page("cursor-hackathon-san-salvador"))
    write(eventField(), "otro")
    unmount()

    render(page("cursor-hackathon-san-salvador"))
    expect(eventField()).toHaveValue("otro")
  })
})

describe("when it cannot be sent", () => {
  it.each([
    ["nothing", undefined],
    ["an error page", new Response("<h1>Bad gateway</h1>", { status: 502 })],
  ])("does not wait forever if the host answers %s", async (_, given) => {
    save.mockResolvedValueOnce(given as never)
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())

    expect(await screen.findByRole("alert")).toHaveTextContent(
      copy.failures.failed
    )
    expect(quoteField()).toHaveValue(quote)
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
  })

  it("gives up on an answer that does not come", async () => {
    const clock = new AbortController()
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(clock.signal)
    save.mockImplementationOnce(
      ({ signal }) =>
        new Promise((_, reject) => {
          signal?.addEventListener("abort", () => reject(clock.signal.reason))
        })
    )
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    expect(button()).toHaveTextContent(copy.submitting)

    await act(async () => clock.abort())
    expect(screen.getByRole("alert")).toHaveTextContent(copy.failures.failed)
    expect(answering()).toBe(true)
    expect(quoteField()).toHaveValue(quote)
  })

  it("keeps everything, says so, and the retry is the same testimonial", async () => {
    save.mockRejectedValueOnce(new TypeError("Failed to fetch"))
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())

    expect(await screen.findByRole("alert")).toHaveTextContent(
      copy.failures.failed
    )
    expect(quoteField()).toHaveValue(quote)
    expect(field(copy.emailLabel)).toHaveValue("ana@example.com")
    expect(consentBox().checked).toBe(true)
    expect(button()).toHaveTextContent(copy.submit)
    // In sight when it was sent, and again under the message. At once: a
    // smooth scroll would still be going when the answer arrives.
    const atOnce = expect.objectContaining({ behavior: "instant" })
    expect(shown).toEqual([
      [button(), atOnce],
      [button(), atOnce],
    ])

    const release = holdAnswer()
    fireEvent.click(button())
    // It says it is sending, not that it failed.
    expect(screen.queryByRole("alert")).toBeNull()
    await release({ status: "ok" })
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(save).toHaveBeenCalledTimes(2)
    // The first may have been stored, with its answer lost on the way back.
    expect(sentData(1)).toEqual(sentData(0))
  })

  it("is still the same testimonial after a reload", async () => {
    save.mockRejectedValueOnce(new TypeError("Failed to fetch"))
    const { unmount } = render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("alert")
    unmount()

    render(page())
    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(1)).toEqual(sentData(0))
  })

  it("sends a corrected text as another one, so the correction is not lost", async () => {
    save.mockRejectedValueOnce(new TypeError("Failed to fetch"))
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("alert")

    write(quoteField(), `${quote} Y volvería.`)
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(1).quote).toBe(`${quote} Y volvería.`)
    expect(sentData(1).id).not.toBe(sentData(0).id)
  })

  it.each([
    "failed",
    "unavailable",
    "limitedByEmail",
    "limitedByTotal",
  ] as const)("explains %s and keeps the text", async (status) => {
    save.mockResolvedValue({ status })
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())

    expect(await screen.findByRole("alert")).toHaveTextContent(
      copy.failures[status]
    )
    expect(quoteField()).toHaveValue(quote)
  })
})

describe("the poster", () => {
  it("invites to write, without an example of anybody", () => {
    render(page())
    expect([...poster().children].map((part) => part.textContent)).toEqual([
      copy.posterInvite,
      `${copy.posterName}${copy.posterRole}`,
    ])
    // The mark is a picture. As a letter, Safari measures it wrong.
    expect(printed.mock.lastCall?.[0]).toHaveProperty("glyph")
    expect(printed.mock.lastCall?.[0]).not.toHaveProperty("text")
  })

  it("follows what is written, without printing the mark again", () => {
    render(page())
    const before = printed.mock.lastCall?.[0]
    printed.mockClear()

    write(quoteField(), "Primera línea\n\n\n\nSegunda   línea")
    write(field(copy.nameLabel), "Cher")
    write(field(copy.roleLabel), "Cantante")

    const [words, who] = [...poster().children]
    expect(words.textContent).toBe("Primera línea\n\nSegunda línea")
    expect(who.textContent).toBe("CherCantante")
    // The mark is drawn again only when what it gets changes.
    expect(printed).toHaveBeenCalled()
    for (const [props] of printed.mock.calls) expect(props).toEqual(before)
  })
})
