import { describe, expect, it } from "vitest"

import { countCharacters, photoData, readTestimonial } from "./testimonial"

const quote = "Hoy contesto cotizaciones en diez minutos."

const complete = {
  quote,
  name: "Ana Pérez",
  role: "Gerente de operaciones",
  consent: true,
}

const read = (changes: Record<string, unknown> = {}) =>
  readTestimonial({ ...complete, ...changes })

describe("readTestimonial", () => {
  it("accepts a complete testimonial", () => {
    expect(read()).toEqual({
      testimonial: { quote, name: "Ana Pérez", role: "Gerente de operaciones" },
      problems: {},
    })
  })

  it.each([
    ["quote", "", "missing"],
    ["quote", " \n \u200b ", "missing"],
    ["quote", "a".repeat(19), "short"],
    // Spaces do not make a text long enough.
    ["quote", `corto${" ".repeat(60)}texto`, "short"],
    ["quote", "a".repeat(161), "long"],
    ["name", "", "missing"],
    ["name", "A", "short"],
    ["name", "a".repeat(81), "long"],
    ["role", "", "missing"],
    ["role", "X", "short"],
    ["role", "a".repeat(81), "long"],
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
    ["quote", 20],
    ["quote", 160],
    ["name", 2],
    ["name", 80],
    ["role", 2],
    ["role", 80],
  ])("takes a %s of exactly %i characters", (field, length) => {
    expect(read({ [field]: "a".repeat(length) }).problems).toEqual({})
  })

  it("counts an emoji as the database does, not as two characters", () => {
    expect(countCharacters("👏👏")).toBe(2)
    expect(read({ quote: "👏".repeat(160) }).problems).toEqual({})
    expect(read({ quote: "👏".repeat(19) }).problems).toEqual({
      quote: "short",
    })
  })

  it("lists the problems in the order of the form", () => {
    expect(Object.keys(readTestimonial({}).problems)).toEqual([
      "quote",
      "name",
      "role",
      "consent",
    ])
  })

  it("survives anything in place of the fields", () => {
    for (const value of [null, 7, [], {}, ["a"], { quote }]) {
      const { testimonial, problems } = readTestimonial({
        quote: value,
        name: value,
        role: value,
        consent: value,
      })
      expect(testimonial).toBeNull()
      expect(problems.quote).toBe("missing")
    }
  })
})

describe("cleaning", () => {
  it("trims, collapses spaces and lines, and drops what nobody sees", () => {
    const { testimonial } = read({
      quote: `\r\n  Primera línea.   \r\n\r\n\u0007 Segunda línea. \n`,
      name: "  Ana\u0000 \u00a0 P\u200bérez\n",
      role: "Gerente\tde \u202eoperaciones\u202c",
    })
    expect(testimonial).toEqual({
      quote: "Primera línea. Segunda línea.",
      name: "Ana Pérez",
      role: "Gerente de operaciones",
    })
  })

  it("writes an accent as one character, so it counts as one", () => {
    // How macOS spells it when a text is copied from a file's name.
    const { testimonial } = read({ name: "Ana Pe\u0301rez" })
    expect(testimonial?.name).toBe("Ana P\u00e9rez")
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
    }).testimonial
    expect(first).not.toBeNull()
    expect(readTestimonial({ ...first, consent: true }).testimonial).toEqual(
      first
    )
  })
})

describe("photoData", () => {
  it("takes the base64 out of a JPEG of the form", () => {
    expect(photoData("data:image/jpeg;base64,/9j/4AAQSkZJRg==")).toBe(
      "/9j/4AAQSkZJRg=="
    )
  })

  it.each([
    null,
    7,
    "",
    "data:,",
    "https://example.com/foto.jpg",
    "data:image/png;base64,iVBORw0KGgo=",
    // It says JPEG and it is not: its first bytes are others.
    "data:image/jpeg;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+",
    "data:image/jpeg;base64,/9j/4AAQ<script>",
    `data:image/jpeg;base64,/9j/${"A".repeat(1_400_000)}`,
  ])("refuses anything else (%#)", (value) => {
    expect(photoData(value)).toBeNull()
  })
})
