import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { es } from "@/content/es"
import { addDays, isWeekend, mondayOf } from "@/lib/booking-weeks"
import { dayKey } from "@/lib/cal-booking"
import { Booker } from "./booker"

// jsdom has no layout to scroll.
beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn())
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const copy = es.booking.booker

function todayAtTen() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10)
}

function slotsResponse(start: Date) {
  return Response.json({
    status: "success",
    data: { [dayKey(start)]: [{ start: start.toISOString() }] },
  })
}

function stubCal() {
  const start = todayAtTen()
  const fetchMock = vi.fn((_url: string, init?: RequestInit) => {
    if (init?.method === "POST") {
      return Promise.resolve(
        Response.json(
          {
            status: "success",
            data: { uid: "abc123", start: start.toISOString() },
          },
          { status: 201 }
        )
      )
    }
    return Promise.resolve(slotsResponse(start))
  })
  vi.stubGlobal("fetch", fetchMock)
  return { fetchMock, start }
}

function refuseBooking(
  fetchMock: ReturnType<typeof stubCal>["fetchMock"],
  status: number,
  message: string
) {
  const original = fetchMock.getMockImplementation()!
  fetchMock.mockImplementation((url, init) =>
    init?.method === "POST"
      ? Promise.resolve(
          Response.json({ status: "error", error: { message } }, { status })
        )
      : original(url, init)
  )
}

function renderBooker(topic?: "consultoria") {
  return render(
    <Booker
      calLink="walter-ailabs/diagnostico"
      topic={topic}
      locale="es"
      copy={copy}
      title={es.booking.embedTitle}
      headline={es.booking.headline}
      lead={es.booking.body}
    />
  )
}

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(copy.nameLabel), "Ana Pérez")
  await user.type(screen.getByLabelText(copy.emailLabel), "ana@empresa.com")
  await user.type(screen.getByLabelText(copy.companyLabel), "Empresa")
  await user.type(screen.getByLabelText(copy.phoneLabel), "7000 0000")
  await user.click(screen.getByRole("radio", { name: copy.roles.owner }))
  await user.type(
    screen.getByLabelText(copy.notesLabel),
    "Las cotizaciones por WhatsApp"
  )
}

describe("Booker", () => {
  it("lists the times of the first available day and books one", async () => {
    const { fetchMock, start } = stubCal()
    const user = userEvent.setup()
    renderBooker("consultoria")

    await user.click(await screen.findByRole("button", { name: /10:00/ }))

    // The clicked time is gone; focus continues in the form.
    expect(document.activeElement).toBe(screen.getByLabelText(copy.nameLabel))

    // The service page's topic arrives selected.
    const topic = screen.getByRole("radio", { name: copy.topics.consultoria })
    expect((topic as HTMLInputElement).checked).toBe(true)

    await fillForm(user)
    await user.click(screen.getByRole("button", { name: copy.submit }))

    const confirmed = await screen.findByRole("heading", {
      name: copy.confirmedTitle,
    })
    expect(document.activeElement).toBe(confirmed)
    expect(screen.getByText("ana@empresa.com")).toBeTruthy()

    const post = fetchMock.mock.calls.find(
      ([, init]) => init?.method === "POST"
    )
    const body = JSON.parse(String(post?.[1]?.body))
    expect(body.start).toBe(start.toISOString())
    expect(body.attendee.email).toBe("ana@empresa.com")
    expect(body.bookingFieldsResponses.tema).toBe(
      "Consultoría: saber por dónde empezar con IA"
    )
    expect(body.bookingFieldsResponses.cargo).toBe("Dueño o gerente general")
    expect(body.bookingFieldsResponses.notes).toBe(
      "Las cotizaciones por WhatsApp"
    )
    expect(body.attendee.phoneNumber).toBe("+50370000000")
  })

  it("goes back to fresh times when the slot was taken", async () => {
    const { fetchMock } = stubCal()
    refuseBooking(
      fetchMock,
      400,
      "User either already has booking at this time or is not available"
    )
    const user = userEvent.setup()
    renderBooker()

    await user.click(await screen.findByRole("button", { name: /10:00/ }))
    await fillForm(user)
    await user.click(screen.getByRole("radio", { name: copy.topics.indeciso }))
    await user.click(screen.getByRole("button", { name: copy.submit }))

    expect((await screen.findByRole("alert")).textContent).toBe(copy.rejected)
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /10:00/ })).toBeTruthy()
    )
  })

  it("keeps the form when cal.com refuses for another reason", async () => {
    const { fetchMock } = stubCal()
    refuseBooking(fetchMock, 429, "ThrottlerException: Too Many Requests")
    const user = userEvent.setup()
    renderBooker()

    await user.click(await screen.findByRole("button", { name: /10:00/ }))
    await fillForm(user)
    await user.click(screen.getByRole("radio", { name: copy.topics.indeciso }))
    await user.click(screen.getByRole("button", { name: copy.submit }))

    expect((await screen.findByRole("alert")).textContent).toBe(copy.failed)
    expect(screen.getByLabelText(copy.nameLabel)).toBeTruthy()
    expect(screen.getByRole("button", { name: copy.submit })).toHaveProperty(
      "disabled",
      false
    )
  })

  it("offers a retry when the calendar cannot load", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")))
    renderBooker()
    expect(await screen.findByText(copy.loadError)).toBeTruthy()
    expect(screen.getByRole("button", { name: copy.retry })).toBeTruthy()
  })

  it("names what is missing under each question and focuses the first", async () => {
    const { fetchMock } = stubCal()
    const user = userEvent.setup()
    renderBooker()

    await user.click(await screen.findByRole("button", { name: /10:00/ }))
    await user.type(screen.getByLabelText(copy.emailLabel), "ana@")
    await user.click(screen.getByRole("button", { name: copy.submit }))

    expect(document.activeElement).toBe(screen.getByLabelText(copy.nameLabel))
    // Name, company, phone and notes are empty; the two questions too.
    expect(screen.getAllByText(copy.missingField)).toHaveLength(4)
    expect(screen.getAllByText(copy.missingChoice)).toHaveLength(2)
    expect(screen.getByText(copy.emailInvalid)).toBeTruthy()
    expect(
      fetchMock.mock.calls.some(([, init]) => init?.method === "POST")
    ).toBe(false)

    await user.type(screen.getByLabelText(copy.nameLabel), "Ana")
    expect(screen.getAllByText(copy.missingField)).toHaveLength(3)
  })

  it("opens on the first week with times, Monday to Friday", async () => {
    const friday = addDays(mondayOf(new Date()), 11)
    friday.setHours(10)
    stubSlots([friday])
    renderBooker()

    // That Friday comes chosen and leads the first row of the calendar.
    const days = await screen.findAllByRole("gridcell")
    expect(days[4].getAttribute("aria-selected")).toBe("true")
    expect(days[4].textContent).toContain(String(friday.getDate()))
    expect(
      screen
        .getAllByRole("columnheader")
        .map((header) => header.getAttribute("aria-label"))
    ).toEqual(["lunes", "martes", "miércoles", "jueves", "viernes"])
    expect(
      screen.getByRole("group", {
        name: new RegExp(`${friday.getDate()} de .*, ${copy.dayParts.morning}`),
      })
    ).toBeTruthy()
  })

  it("adds the weekend when a time falls on it", async () => {
    const saturday = addDays(mondayOf(new Date()), 12)
    saturday.setHours(7)
    expect(isWeekend(saturday)).toBe(true)
    stubSlots([saturday])
    renderBooker()

    await screen.findByRole("button", { name: /7:00/ })
    expect(screen.getAllByRole("columnheader")).toHaveLength(7)
  })

  it("moves between the days with times with the arrow keys", async () => {
    const monday = addDays(mondayOf(new Date()), 7)
    const at = (days: number) => {
      const date = addDays(monday, days)
      date.setHours(10)
      return date
    }
    stubSlots([at(0), at(3), at(7)])
    const user = userEvent.setup()
    renderBooker()

    const selected = () =>
      screen.getByRole("gridcell", { selected: true }).querySelector("button")!
    await screen.findByRole("button", { name: /10:00/ })
    selected().focus()

    // Tuesday and Wednesday have no times.
    await user.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(selected())
    expect(selected().dataset.day).toBe(dayKey(at(3)))
    await user.keyboard("{ArrowLeft}{ArrowDown}")
    expect(selected().dataset.day).toBe(dayKey(at(7)))
  })

  it("keeps the times of weeks the visitor pages away from", async () => {
    const monday = addDays(mondayOf(new Date()), 7)
    monday.setHours(10)
    stubSlots([monday])
    const user = userEvent.setup()
    renderBooker()

    await screen.findByRole("button", { name: /10:00/ })
    await user.click(screen.getByRole("button", { name: copy.nextWeeks }))
    expect(await screen.findByText(copy.noTimes)).toBeTruthy()
    await user.click(screen.getByRole("button", { name: copy.previousWeeks }))
    expect(screen.getByRole("button", { name: /10:00/ })).toBeTruthy()
    expect(
      screen.getByRole("button", { name: copy.previousWeeks })
    ).toHaveProperty("disabled", true)
  })
})

/** Answers each month with the starts that fall in it, like cal.com does. */
function stubSlots(starts: Array<Date>) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      const query = new URL(url).searchParams
      const from = new Date(query.get("start")!)
      const to = new Date(query.get("end")!)
      const data = Object.fromEntries(
        starts
          .filter((start) => start >= from && start <= to)
          .map((start) => [dayKey(start), [{ start: start.toISOString() }]])
      )
      return Promise.resolve(Response.json({ status: "success", data }))
    })
  )
}
