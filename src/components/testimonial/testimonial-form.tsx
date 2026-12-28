import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons"
import { useHydrated } from "@tanstack/react-router"

import {
  Field,
  Labelled,
  fieldClassName,
  problemClassName,
} from "@/components/campaign/form-fields"
import { inputVariants } from "@/components/ui/input"
import { NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import type { Locale, TestimonialContent } from "@/content"
import { fill } from "@/lib/fill"
import {
  COMPANY_WORK,
  OTHER_EVENT,
  TESTIMONIAL_LIMITS,
  cleanLine,
  cleanText,
  countCharacters,
  isTestimonialEvent,
  readTestimonial,
} from "@/lib/testimonial"
import type {
  Testimonial,
  TestimonialAnswer,
  TestimonialFailure,
  TestimonialField,
  TestimonialProblems,
  TestimonialRequest,
} from "@/lib/testimonial"
import {
  DRAFT_FIELDS,
  clearDraft,
  readDraft,
  saveDraft,
} from "@/lib/testimonial-draft"
import type { TestimonialDraft } from "@/lib/testimonial-draft"
import { cn } from "@/lib/utils"
import { saveTestimonial } from "@/server/testimonials"

/** How long a phone with a bad signal waits before it says it failed. */
const WAIT_MS = 20_000

/**
 * How the button comes into sight. Never smoothly: a scroll that is still going
 * when the answer arrives leaves the confirmation under the header.
 */
const AT_ONCE = { block: "nearest", behavior: "instant" } as const

/** What would be published of what is written so far. */
export type Written = Pick<Testimonial, "quote" | "name" | "role">

type TestimonialFormProps = {
  locale: Locale
  copy: TestimonialContent
  /** The events with a page, first in the first question. */
  events: ReadonlyArray<{ slug: string; name: string }>
  /** The event the link was sent for (`?evento=`). */
  evento?: string
  written: Written
  onWrite: (written: Written) => void
  onSent: (testimonial: Testimonial) => void
}

function valuesOf(form: HTMLFormElement) {
  const data = new FormData(form)
  const text = (name: string) => String(data.get(name) ?? "")
  return {
    event: text("event"),
    quote: text("quote"),
    name: text("name"),
    role: text("role"),
    email: text("email"),
    linkedin: text("linkedin"),
    consent: data.has("consent"),
    asunto: text("asunto"),
  }
}

type Values = ReturnType<typeof valuesOf>

/** A v4 UUID. `randomUUID` is missing over plain http, as on a local network. */
function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(""))
    .join("-")
}

/** Without signal, or without an answer in time, it was not sent. */
async function send(request: TestimonialRequest): Promise<TestimonialAnswer> {
  try {
    const answer = (await saveTestimonial({
      data: request,
      signal: AbortSignal.timeout(WAIT_MS),
    })) as TestimonialAnswer | undefined
    // The host can answer in its place, with an error page or JSON of its own.
    if (typeof answer?.status === "string") return answer
  } catch {
    // Said below, like any other answer that is not ours.
  }
  return { status: "failed" }
}

function problemText(
  copy: TestimonialContent,
  field: TestimonialField,
  problems: TestimonialProblems
) {
  const problem = problems[field]
  if (!problem) return undefined
  const texts = copy.problems
  if (field === "event" || field === "consent") return texts[field]
  // An empty text is told how much to write, not only that it is missing.
  if (problem === "missing" && field !== "quote") return texts.missing
  if (field === "email" || field === "linkedin") return texts[field]
  return fill(
    problem === "long" ? texts.long : texts.short,
    TESTIMONIAL_LIMITS[field]
  )
}

/**
 * The form of `/testimonio`. The fields keep what is typed by themselves, even
 * before the page is ready, and every key saves the draft. What is wrong is
 * named under its own field and the first one takes the focus. When it cannot
 * be sent nothing moves, and sending the same words again is the same row.
 */
function TestimonialForm({
  locale,
  copy,
  events,
  evento,
  written,
  onWrite,
  onSent,
}: TestimonialFormProps) {
  const ready = useHydrated()
  const consentId = useId()
  const [problems, setProblems] = useState<TestimonialProblems>({})
  const [failure, setFailure] = useState<TestimonialFailure>()
  const [sending, setSending] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  /** The second tap of a double tap comes before the state does. */
  const busy = useRef(false)
  const attempt = useRef<TestimonialDraft["attempt"]>(undefined)
  /** The first field with a problem, until it takes the focus. */
  const focusNext = useRef<string>(undefined)

  /** How the page opens: only the link answers something, the first question. */
  const untouched = (field: TestimonialField) =>
    field === "event" ? (evento ?? "") : ""

  const keep = (values: Values) => {
    // Opening a link is not writing yet, and its event is not the person's.
    if (DRAFT_FIELDS.every((field) => values[field] === untouched(field))) {
      clearDraft()
      return
    }
    const draft: TestimonialDraft = { linked: evento, attempt: attempt.current }
    for (const field of DRAFT_FIELDS) draft[field] = values[field]
    saveDraft(draft)
  }

  /** What is in the fields goes to the draft and to the poster. */
  const follow = (values: Values) => {
    keep(values)
    onWrite({
      quote: cleanText(values.quote),
      name: cleanLine(values.name),
      role: cleanLine(values.role),
    })
  }

  // Once, when the page is ready: the draft goes where nothing was typed yet.
  useEffect(() => {
    if (!form.current) return
    const draft = readDraft()
    attempt.current = draft.attempt
    for (const field of DRAFT_FIELDS) {
      const control = form.current.elements.namedItem(field)
      const value = draft[field]
      if (
        !value ||
        !(
          control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement ||
          control instanceof HTMLSelectElement
        ) ||
        control.value !== untouched(field)
      ) {
        continue
      }
      // The link of another event brings its own answer to the first question.
      if (
        field === "event" &&
        (!isTestimonialEvent(value) || (evento && draft.linked !== evento))
      ) {
        continue
      }
      control.value = value
    }
    follow(valuesOf(form.current))
  }, [])

  const refuse = (found: TestimonialProblems) => {
    setSending(false)
    setProblems(found)
    focusNext.current = Object.keys(found)[0]
  }

  // After the render: while it is being sent no field can take the focus.
  useEffect(() => {
    const field = focusNext.current
    if (!field) return
    focusNext.current = undefined
    form.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
  }, [problems])

  // What went wrong is said over the button, which stays there to try again.
  useLayoutEffect(() => {
    if (failure) button.current?.scrollIntoView(AT_ONCE)
  }, [failure])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy.current) return
    const values = valuesOf(event.currentTarget)
    const { testimonial, problems: found } = readTestimonial(values)
    setFailure(undefined)
    if (!testimonial) {
      refuse(found)
      return
    }

    busy.current = true
    setProblems({})
    setSending(true)
    // The fields stop answering, and the one that has the focus would lose it.
    button.current?.focus({ preventScroll: true })
    button.current?.scrollIntoView(AT_ONCE)
    const content = JSON.stringify(testimonial)
    // Corrected after a failed try, it is another row: the first may be stored.
    if (attempt.current?.content !== content) {
      attempt.current = { id: newId(), content }
      keep(values)
    }
    const answer = await send({
      ...testimonial,
      id: attempt.current.id,
      locale,
      consent: values.consent,
      asunto: values.asunto,
    })
    if (answer.status === "ok") {
      clearDraft()
      onSent(testimonial)
      return
    }
    busy.current = false
    if (answer.status === "invalid") {
      refuse(answer.problems)
      return
    }
    setSending(false)
    setFailure(answer.status in copy.failures ? answer.status : "failed")
  }

  /** A field's problem goes away as soon as it is answered. */
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement
    if (name in problems) setProblems((all) => ({ ...all, [name]: undefined }))
    follow(valuesOf(event.currentTarget))
  }

  const { min, max } = TESTIMONIAL_LIMITS.quote
  const count = countCharacters(written.quote)
  const tooLong = count > max
  const countText = fill(
    copy.quoteCount[
      count === 0 ? "empty" : count < min ? "short" : tooLong ? "long" : "ok"
    ],
    { n: count, min, max }
  )

  return (
    <form
      ref={form}
      // Never the address bar, whatever happens before the page is ready.
      method="post"
      noValidate
      onSubmit={onSubmit}
      onInput={onInput}
      aria-label={copy.headline}
      aria-busy={sending}
      className="grid grid-cols-1 gap-5"
    >
      <div
        inert={sending}
        // `grid-cols-1` everywhere: a long word would widen a column of its own.
        className="grid grid-cols-1 gap-[1.125rem] [&_input,&_select]:scroll-mt-10 [&_textarea]:scroll-mt-20"
      >
        <Labelled
          label={copy.eventLabel}
          problem={problemText(copy, "event", problems)}
        >
          {(props) => (
            <div className="relative">
              <select
                {...props}
                name="event"
                required
                autoComplete="off"
                defaultValue={evento ?? ""}
                className={cn(
                  inputVariants({ size: "xl" }),
                  fieldClassName,
                  "h-12 appearance-none truncate pr-11 invalid:text-muted-foreground"
                )}
              >
                <NativeSelectOption value="" disabled hidden>
                  {copy.eventPlaceholder}
                </NativeSelectOption>
                {events.map((event) => (
                  <NativeSelectOption key={event.slug} value={event.slug}>
                    {event.name}
                  </NativeSelectOption>
                ))}
                <NativeSelectOption value={OTHER_EVENT}>
                  {copy.otherEvent}
                </NativeSelectOption>
                <NativeSelectOption value={COMPANY_WORK}>
                  {copy.companyWork}
                </NativeSelectOption>
              </select>
              <HugeiconsIcon
                icon={UnfoldMoreIcon}
                strokeWidth={2}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          )}
        </Labelled>

        <Labelled
          label={copy.quoteLabel}
          guide={copy.quoteHint}
          hint={countText}
          problem={tooLong ? countText : problemText(copy, "quote", problems)}
        >
          {(props) => (
            <Textarea
              {...props}
              name="quote"
              size="xl"
              required
              rows={4}
              // It grows with the text. From `lg` the poster shows all of it, so
              // it stops growing where the button would leave the screen.
              className={cn(
                fieldClassName,
                "min-h-30 lg:max-h-34 lg:min-h-24 lg:[@media(max-height:60rem)]:max-h-24"
              )}
            />
          )}
        </Labelled>
        {/* Said once, when the text goes over; the count itself stays quiet. */}
        <span role="status" className="sr-only">
          {tooLong ? fill(copy.problems.long, { max }) : ""}
        </span>

        <div className="grid items-start gap-x-4 gap-y-[1.125rem] sm:grid-cols-2">
          <Field
            label={copy.nameLabel}
            problem={problemText(copy, "name", problems)}
            name="name"
            autoComplete="name"
            autoCapitalize="words"
          />
          <Field
            label={copy.roleLabel}
            hint={copy.roleHint}
            problem={problemText(copy, "role", problems)}
            name="role"
            autoComplete="organization-title"
          />
          <Field
            label={copy.emailLabel}
            hint={copy.emailHint}
            problem={problemText(copy, "email", problems)}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
          />
          <Field
            label={copy.linkedinLabel}
            hint={copy.linkedinHint}
            problem={problemText(copy, "linkedin", problems)}
            name="linkedin"
            required={false}
            // Not `type="url"`: people paste it without the `https://`.
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        <div>
          <label className="flex cursor-pointer gap-3 rounded-xl bg-surface p-3.5 text-[0.9375rem] leading-snug">
            <input
              type="checkbox"
              name="consent"
              required
              // Browsers tick it again on a reload if they are let.
              autoComplete="off"
              aria-invalid={problems.consent ? true : undefined}
              aria-describedby={problems.consent ? consentId : undefined}
              className="size-6 shrink-0 cursor-pointer rounded-sm accent-purple aria-invalid:ring-2 aria-invalid:ring-destructive"
            />
            <span>{copy.consent}</span>
          </label>
          {problems.consent ? (
            <p id={consentId} className={cn(problemClassName, "mt-1.5")}>
              {problemText(copy, "consent", problems)}
            </p>
          ) : null}
        </div>

        {/* Out of sight, of the tab order and of autofill: only bots write here. */}
        <input
          name="asunto"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="sr-only"
        />
      </div>

      {failure ? (
        <p role="alert" className="text-small font-semibold text-destructive">
          {copy.failures[failure]}
        </p>
      ) : null}

      <button
        ref={button}
        // Until the page is ready it cannot send anything, nor lose it.
        type={ready ? "submit" : "button"}
        aria-disabled={sending ? true : undefined}
        className="btn min-h-12 scroll-mb-5 justify-self-start px-6 aria-disabled:pointer-events-none aria-disabled:opacity-55 max-sm:w-full"
      >
        {sending ? copy.submitting : copy.submit}
      </button>
    </form>
  )
}

export { TestimonialForm }
