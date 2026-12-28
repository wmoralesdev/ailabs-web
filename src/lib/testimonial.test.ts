import { describe, expect, it } from "vitest"

import { EVENT_PAGE_IDS, eventPageSlug } from "@/lib/event-pages"
import { countCharacters, readTestimonial } from "./testimonial"

const quote =
  "Fui sin saber programar y salí con un asistente que contesta mis correos."

const complete = {
  event: "cursor-hackathon-san-salvador",
  quote,
  name: "Ana Pérez",
  role: "Gerente de operaciones",
  email: "ana@example.com",
  linkedin: "",
  consent: true,
}

const read = (changes: Record<string, unknown> = {}) =>
  readTestimonial({ ...complete, ...changes })

describe("readTestimonial", () => {
  it("accepts a complete testimonial", () => {
    expect(read()).toEqual({
      testimonial: {
        event: "cursor-hackathon-san-salvador",
        quote,
        name: "Ana Pérez",
        role: "Gerente de operaciones",
        email: "ana@example.com",
        linkedin: null,
      },
      problems: {},
    })
  })

  it.each([
    ["event", "", "missing"],
    ["event", "un-evento-que-no-existe", "missing"],
    ["event", "/events/cursor-hackathon-san-salvador", "missing"],
    ["quote", "", "missing"],
    ["quote", " \n \u200b ", "missing"],
    ["quote", "a".repeat(39), "short"],
    // Spaces do not make a text long enough.
    ["quote", `corto${" ".repeat(60)}texto`, "short"],
    ["quote", "a".repeat(501), "long"],
    ["name", "", "missing"],
    ["name", "A", "short"],
    ["name", "a".repeat(81), "long"],
    ["role", "", "missing"],
    ["role", "X", "short"],
    ["role", "a".repeat(101), "long"],
    ["email", "", "missing"],
    ["email", "ana", "invalid"],
    ["email", "ana@example", "invalid"],
    ["email", "ana@example.c", "invalid"],
    ["email", "ana@@example.com", "invalid"],
    ["email", "ana @example.com", "invalid"],
    ["email", "ana@example.com, otra@example.com", "invalid"],
    ["email", `${"a".repeat(250)}@example.com`, "invalid"],
    ["linkedin", "Ana Pérez", "invalid"],
    ["consent", false, "missing"],
    ["consent", undefined, "missing"],
    // Only the box itself: a text that looks like a yes is not one.
    ["consent", "true", "missing"],
    ["consent", "on", "missing"],
    ["consent", 1, "missing"],
  ])("refuses %s when it is %j", (field, value, problem) => {
    expect(read({ [field]: value })).toEqual({
      testimonial: null,
      problems: { [field]: problem },
    })
  })

  it.each([
    ["quote", 40],
    ["quote", 500],
    ["name", 2],
    ["name", 80],
    ["role", 2],
    ["role", 100],
  ])("takes a %s of exactly %i characters", (field, length) => {
    expect(read({ [field]: "a".repeat(length) }).problems).toEqual({})
  })

  it("counts an emoji as the database does, not as two characters", () => {
    expect(countCharacters("👏👏")).toBe(2)
    expect(read({ quote: "👏".repeat(500) }).problems).toEqual({})
    expect(read({ quote: "👏".repeat(39) }).problems).toEqual({
      quote: "short",
    })
  })

  it("takes the events with a page and the two other answers", () => {
    const events = [...EVENT_PAGE_IDS.map(eventPageSlug), "otro", "empresa"]
    expect(events).toHaveLength(9)
    for (const event of events) {
      expect(read({ event }).testimonial?.event).toBe(event)
    }
  })

  it("lists the problems in the order of the form", () => {
    expect(Object.keys(readTestimonial({ linkedin: "x" }).problems)).toEqual([
      "event",
      "quote",
      "name",
      "role",
      "email",
      "linkedin",
      "consent",
    ])
  })

  it("survives anything in place of the fields", () => {
    for (const value of [null, 7, [], {}, ["a"], { quote }]) {
      const { testimonial, problems } = readTestimonial({
        event: value,
        quote: value,
        name: value,
        role: value,
        email: value,
        linkedin: value,
        consent: value,
      })
      expect(testimonial).toBeNull()
      expect(problems.quote).toBe("missing")
    }
  })
})

describe("cleaning", () => {
  it("trims, collapses spaces and drops what nobody sees", () => {
    const { testimonial } = read({
      name: "  Ana\u0000 \u00a0 P\u200bérez\n",
      role: "Gerente\tde \u202eoperaciones\u202c",
      email: " Ana@Example.COM ",
    })
    expect(testimonial).toMatchObject({
      name: "Ana Pérez",
      role: "Gerente de operaciones",
      email: "ana@example.com",
    })
  })

  it("writes an accent as one character, so it counts as one", () => {
    // How macOS spells it when a text is copied from a file's name.
    const { testimonial } = read({ name: "Ana Pe\u0301rez" })
    expect(testimonial?.name).toBe("Ana P\u00e9rez")
  })

  it("keeps the paragraphs of the text", () => {
    const { testimonial } = read({
      quote: `\r\n  Primer párrafo,   con espacios. \r\n\r\n\r\n\r\nSegundo párrafo.\u0007\nOtra línea.  \n\n`,
    })
    expect(testimonial?.quote).toBe(
      "Primer párrafo, con espacios.\n\nSegundo párrafo.\nOtra línea."
    )
  })

  it("does not break the emoji that are several in one", () => {
    const family = "👩🏽‍💻 👨‍👩‍👧‍👦 🇸🇻 ❤️"
    expect(read({ quote: `${quote} ${family}` }).testimonial?.quote).toBe(
      `${quote} ${family}`
    )
  })

  it("leaves half an emoji out, which the database would refuse", () => {
    expect(read({ name: "Ana \ud83d Pérez" }).testimonial?.name).toBe(
      "Ana Pérez"
    )
  })

  it("reads what it has cleaned as the same testimonial", () => {
    // The browser cleans it, and the server cleans what the browser sent.
    const first = read({
      quote: `  ${quote}\r\n\r\n\r\n👩🏽‍💻\u200b\u200d fin \u0007 `,
      name: " Ana \u200b Pérez ",
      linkedin: "linkedin.com/in/ana-pérez/?utm_source=share",
    }).testimonial
    expect(first).not.toBeNull()
    expect(readTestimonial({ ...first, consent: true }).testimonial).toEqual(
      first
    )
  })
})

describe("the LinkedIn profile", () => {
  it.each([
    "https://www.linkedin.com/in/ana-perez",
    "http://linkedin.com/in/ana-perez/",
    "linkedin.com/in/ana-perez",
    "www.linkedin.com/in/ana-perez?utm_source=share&utm_medium=ios",
    "HTTPS://SV.LinkedIn.com/in/ana-perez/recent-activity/#top",
    "  https://es.linkedin.com/in/ana-perez/es ",
  ])("keeps the profile of %s", (linkedin) => {
    expect(read({ linkedin }).testimonial?.linkedin).toBe(
      "https://www.linkedin.com/in/ana-perez"
    )
  })

  it("keeps an accent, however it was written", () => {
    for (const linkedin of [
      "linkedin.com/in/ana-pérez",
      "https://www.linkedin.com/in/ana-p%C3%A9rez",
    ]) {
      expect(read({ linkedin }).testimonial?.linkedin).toBe(
        "https://www.linkedin.com/in/ana-p%C3%A9rez"
      )
    }
  })

  it.each([
    "ana-perez",
    "@ana-perez",
    "https://www.linkedin.com",
    "https://www.linkedin.com/in/",
    // Whoever is signed in, not a person.
    "https://www.linkedin.com/in/me",
    "https://www.linkedin.com/company/ailabs",
    "https://www.linkedin.com/feed/",
    "https://instagram.com/in/ana-perez",
    "https://linkedin.com.example.com/in/ana-perez",
    "https://notlinkedin.com/in/ana-perez",
    "https://example.com/linkedin.com/in/ana-perez",
    "https://linkedin.com@example.com/in/ana-perez",
    "javascript:alert(1)//linkedin.com/in/ana-perez",
    "ftp://linkedin.com/in/ana-perez",
    "https://www.linkedin.com/in/%",
  ])("refuses %s", (linkedin) => {
    expect(read({ linkedin }).problems).toEqual({ linkedin: "invalid" })
  })
})
