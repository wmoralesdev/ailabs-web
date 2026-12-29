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
import { readPhoto } from "@/lib/photo"
import type { TestimonialAnswer } from "@/lib/testimonial"
import { saveTestimonial } from "@/server/testimonials"
import { TestimonialPage } from "./testimonial-page"

vi.mock("@/server/testimonials", () => ({ saveTestimonial: vi.fn() }))
// jsdom does not open pictures.
vi.mock("@/lib/photo", () => ({ readPhoto: vi.fn() }))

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

const quote =
  "Salí con un asistente que hoy contesta los correos de la oficina."

const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRg=="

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
  vi.mocked(readPhoto).mockReset()
  vi.mocked(readPhoto).mockResolvedValue(PHOTO)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const page = () => <TestimonialPage locale="es" copy={copy} />

const field = <T extends HTMLElement = HTMLInputElement>(label: string) =>
  screen.getByLabelText<T>(label, { selector: "input, textarea" })
/** The title is its label. */
const quoteField = () => field<HTMLTextAreaElement>(copy.headline)
const photoField = () => screen.getByLabelText<HTMLInputElement>(/^Foto/)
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
  write(quoteField(), quote)
  write(field(copy.nameLabel), "Ana Pérez")
  write(field(copy.roleLabel), "Gerente de operaciones")
}

/** Picks a picture, as the phone's gallery does. */
const pickPhoto = () =>
  act(async () => {
    fireEvent.change(photoField(), {
      target: { files: [new File(["x"], "foto.png", { type: "image/png" })] },
    })
  })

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

    await user.type(quoteField(), quote)
    await user.type(field(copy.nameLabel), "  Ana   Pérez ")
    await user.type(field(copy.roleLabel), "Gerente de operaciones")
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
      quote,
      name: "Ana Pérez",
      role: "Gerente de operaciones",
      photo: null,
      consent: true,
      asunto: "",
    })
    expect(screen.getByText(copy.sentBody)).toBeInTheDocument()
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
    render(<TestimonialPage locale="en" copy={testimonialEn} />)
    write(field(testimonialEn.headline), quote)
    write(field(testimonialEn.nameLabel), "Dr. Ana Pérez")
    write(field(testimonialEn.roleLabel), "Dentist")
    fireEvent.click(screen.getByRole("checkbox"))
    fireEvent.click(screen.getByRole("button", { name: testimonialEn.submit }))

    // Nobody is called "Dr.".
    await screen.findByRole("heading", { name: "Thank you, Dr. Ana Pérez" })
    expect(sentData(0)).toMatchObject({ locale: "en", role: "Dentist" })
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
    expect(document.activeElement).toBe(quoteField())
    for (const [control, problem] of [
      [quoteField(), "Escribí al menos 20 caracteres."],
      [field(copy.nameLabel), copy.problems.missing],
      [field(copy.roleLabel), copy.problems.missing],
      [consentBox(), copy.problems.consent],
    ] as const) {
      expect(control).toHaveAttribute("aria-invalid", "true")
      expect(notes(control)).toContain(problem)
    }
    // It is optional.
    expect(photoField()).not.toHaveAttribute("aria-invalid")

    // Answering one leaves the others as they were.
    write(field(copy.nameLabel), "Ana")
    expect(field(copy.nameLabel)).not.toHaveAttribute("aria-invalid")
    expect(field(copy.roleLabel)).toHaveAttribute("aria-invalid", "true")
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
      "Tiene que caber en 80 caracteres."
    )
    expect(quoteField()).toHaveValue(quote)
    expect(button()).toHaveTextContent(copy.submit)
  })

  it("counts the characters, and there is no room for more", () => {
    render(page())
    expect(quoteField()).toHaveAttribute("maxlength", "160")
    expect(notes(quoteField())).toContain(copy.lead)
    for (const length of [0, 5, 160]) {
      write(quoteField(), "👏".repeat(length))
      expect(notes(quoteField())).toContain(`${length} de 160`)
    }
  })
})

describe("the permission", () => {
  it("is never given for the person", () => {
    const { unmount } = render(page())
    expect(consentBox().checked).toBe(false)
    answer()
    fireEvent.click(consentBox())
    unmount()

    // Not even when the draft comes back after a reload.
    render(page())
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
    unmount()

    const { unmount: leave } = render(page())
    expect(quoteField()).toHaveValue(quote)
    expect(field(copy.nameLabel)).toHaveValue("Ana Pérez")
    expect(field(copy.roleLabel)).toHaveValue("Gerente de operaciones")
    expect(poster()).toHaveTextContent(quote)

    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    leave()

    render(page())
    expect(quoteField()).toHaveValue("")
    expect(field(copy.nameLabel)).toHaveValue("")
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

describe("the photo", () => {
  it("is seen at once, goes with the text and stays in the confirmation", async () => {
    render(page())
    answer()
    await pickPhoto()

    expect(screen.getByAltText(copy.photoAlt)).toHaveAttribute("src", PHOTO)
    expect(poster().querySelector("img")).toHaveAttribute("src", PHOTO)

    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(0).photo).toBe(PHOTO)
    expect(poster().querySelector("img")).toHaveAttribute("src", PHOTO)
  })

  it("can be taken out again", async () => {
    render(page())
    answer()
    await pickPhoto()
    fireEvent.click(screen.getByRole("button", { name: copy.photoRemove }))

    expect(screen.queryByAltText(copy.photoAlt)).toBeNull()
    expect(poster().querySelector("img")).toBeNull()
    // The button is gone, and the focus goes back to where one is picked.
    expect(document.activeElement).toBe(photoField())

    fireEvent.click(consentBox())
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(0).photo).toBeNull()
  })

  it("says when it cannot be opened, and keeps the one that was there", async () => {
    render(page())
    await pickPhoto()
    vi.mocked(readPhoto).mockRejectedValueOnce(new Error("HEIC"))
    await pickPhoto()

    expect(screen.getByRole("alert")).toHaveTextContent(copy.problems.photo)
    expect(notes(photoField())).toContain(copy.problems.photo)
    expect(screen.getByAltText(copy.photoAlt)).toHaveAttribute("src", PHOTO)

    await pickPhoto()
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("does not let the text leave without it while it is being read", async () => {
    let ready: (photo: string) => void = () => {}
    vi.mocked(readPhoto).mockReturnValueOnce(
      new Promise((resolve) => {
        ready = resolve
      })
    )
    render(page())
    answer()
    fireEvent.click(consentBox())
    await pickPhoto()

    expect(button()).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(button())
    expect(save).not.toHaveBeenCalled()

    await act(async () => ready(PHOTO))
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(0).photo).toBe(PHOTO)
  })

  it("can be left out when it could not be saved, as the same testimonial", async () => {
    save.mockResolvedValueOnce({ status: "photo" })
    render(page())
    answer()
    await pickPhoto()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    expect(await screen.findByRole("alert")).toHaveTextContent(
      copy.failures.photo
    )

    fireEvent.click(screen.getByRole("button", { name: copy.photoRemove }))
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.click(button())
    await screen.findByRole("heading", { name: "Gracias, Ana" })
    expect(sentData(1)).toEqual({ ...sentData(0), photo: null })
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
    vi.useFakeTimers()
    save.mockImplementationOnce(
      ({ signal }) =>
        new Promise((_, reject) => {
          signal?.addEventListener("abort", () => reject(signal.reason))
        })
    )
    render(page())
    answer()
    fireEvent.click(consentBox())
    fireEvent.click(button())
    expect(button()).toHaveTextContent(copy.submitting)

    await act(() => vi.advanceTimersByTimeAsync(30_000))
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
    expect(field(copy.nameLabel)).toHaveValue("Ana Pérez")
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

  it.each(["failed", "photo", "unavailable", "limited"] as const)(
    "explains %s and keeps the text",
    async (status) => {
      save.mockResolvedValue({ status })
      render(page())
      answer()
      fireEvent.click(consentBox())
      fireEvent.click(button())

      expect(await screen.findByRole("alert")).toHaveTextContent(
        copy.failures[status]
      )
      expect(quoteField()).toHaveValue(quote)
    }
  )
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

    write(quoteField(), "Primera línea\n\nSegunda   línea")
    write(field(copy.nameLabel), "Cher")
    write(field(copy.roleLabel), "Cantante")

    const [words, who] = [...poster().children]
    expect(words.textContent).toBe("Primera línea Segunda línea")
    expect(who.textContent).toBe("CherCantante")
    // The mark is drawn again only when what it gets changes.
    expect(printed).toHaveBeenCalled()
    for (const [props] of printed.mock.calls) expect(props).toEqual(before)
  })
})
