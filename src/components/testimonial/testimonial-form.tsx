import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CameraAdd01Icon } from "@hugeicons/core-free-icons"
import { useHydrated } from "@tanstack/react-router"

import {
  Field,
  fieldClassName,
  noteClassName,
  problemClassName,
} from "@/components/campaign/form-fields"
import { Textarea } from "@/components/ui/textarea"
import type { Locale, TestimonialContent } from "@/content"
import { fill } from "@/lib/fill"
import { readPhoto } from "@/lib/photo"
import {
  TESTIMONIAL_LIMITS,
  cleanLine,
  countCharacters,
  readTestimonial,
} from "@/lib/testimonial"
import type {
  Testimonial,
  TestimonialAnswer,
  TestimonialFailure,
  TestimonialProblems,
  TestimonialRequest,
  TestimonialText,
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
const WAIT_MS = 30_000

/**
 * How the button comes into sight. Never smoothly: a scroll that is still going
 * when the answer arrives leaves the confirmation under the header.
 */
const AT_ONCE = { block: "nearest", behavior: "instant" } as const

/** What would be published of what is written so far. */
export type Written = Testimonial & { photo: string | null }

type TestimonialFormProps = {
  locale: Locale
  copy: TestimonialContent
  /** The page's title is the label of the text, and its lead the guide. */
  quoteId: string
  leadId: string
  written: Written
  onWrite: Dispatch<SetStateAction<Written>>
  onSent: () => void
}

function valuesOf(form: HTMLFormElement) {
  const data = new FormData(form)
  const text = (name: string) => String(data.get(name) ?? "")
  return {
    quote: text("quote"),
    name: text("name"),
    role: text("role"),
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
  // Not `AbortSignal.timeout`: an iPhone still on iOS 15 does not have it, and
  // from there no testimonial could ever be sent.
  const wait = new AbortController()
  const timer = setTimeout(() => wait.abort(), WAIT_MS)
  try {
    const answer = (await saveTestimonial({
      data: request,
      signal: wait.signal,
    })) as TestimonialAnswer | undefined
    // The host can answer in its place, with an error page or JSON of its own.
    if (typeof answer?.status === "string") return answer
  } catch {
    // Said below, like any other answer that is not ours.
  } finally {
    clearTimeout(timer)
  }
  return { status: "failed" }
}

function problemText(
  copy: TestimonialContent,
  field: TestimonialText,
  problems: TestimonialProblems
) {
  const problem = problems[field]
  if (!problem) return undefined
  // An empty text is told how much to write, not only that it is missing.
  if (problem === "missing" && field !== "quote") return copy.problems.missing
  return fill(
    problem === "long" ? copy.problems.long : copy.problems.short,
    TESTIMONIAL_LIMITS[field]
  )
}

/**
 * The form of `/testimonio`: the answer to the title, who says it, a photo if
 * they want, and the permission. The fields keep what is typed by themselves,
 * even before the page is ready, and every key saves the draft. What is wrong
 * is named under its own field and the first one takes the focus. When it
 * cannot be sent nothing moves, and sending the same words again is the same
 * row.
 */
function TestimonialForm({
  locale,
  copy,
  quoteId,
  leadId,
  written,
  onWrite,
  onSent,
}: TestimonialFormProps) {
  const ready = useHydrated()
  const noteId = useId()
  const [problems, setProblems] = useState<TestimonialProblems>({})
  const [badPhoto, setBadPhoto] = useState(false)
  const [failure, setFailure] = useState<TestimonialFailure>()
  const [state, setState] = useState<"idle" | "reading" | "sending">("idle")
  const form = useRef<HTMLFormElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  /** The second tap of a double tap comes before the state does. */
  const busy = useRef(false)
  const attempt = useRef<TestimonialDraft["attempt"]>(undefined)
  /** The first field with a problem, until it takes the focus. */
  const focusNext = useRef<string>(undefined)

  const keep = ({ quote, name, role }: Values) => {
    if (quote || name || role) {
      saveDraft({ quote, name, role, attempt: attempt.current })
    } else clearDraft()
  }

  /** What is in the fields goes to the draft and to the poster. */
  const follow = (values: Values) => {
    keep(values)
    onWrite(({ photo }) => ({
      quote: cleanLine(values.quote),
      name: cleanLine(values.name),
      role: cleanLine(values.role),
      photo,
    }))
  }

  // Once, when the page is ready: the draft goes where nothing was typed yet.
  useEffect(() => {
    if (!form.current) return
    const draft = readDraft()
    attempt.current = draft.attempt
    for (const field of DRAFT_FIELDS) {
      const control = form.current.elements.namedItem(field)
      if (
        (control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement) &&
        !control.value
      ) {
        control.value = draft[field] ?? ""
      }
    }
    follow(valuesOf(form.current))
  }, [])

  const refuse = (found: TestimonialProblems) => {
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

  const setPhoto = (photo: string | null) => {
    onWrite((all) => ({ ...all, photo }))
    setBadPhoto(false)
    // It was about the photo that is no longer there.
    setFailure((before) => (before === "photo" ? undefined : before))
  }

  const pick = async ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
    const file = currentTarget.files?.[0]
    if (!file || busy.current) return
    // Nothing is sent meanwhile: it would leave without the photo.
    busy.current = true
    setState("reading")
    try {
      setPhoto(await readPhoto(file))
    } catch {
      setBadPhoto(true)
    }
    // Picking the same one again has to count as a change.
    currentTarget.value = ""
    busy.current = false
    setState("idle")
  }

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
    setState("sending")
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
      photo: written.photo,
      consent: values.consent,
      asunto: values.asunto,
    })
    if (answer.status === "ok") {
      clearDraft()
      onSent()
      return
    }
    busy.current = false
    setState("idle")
    if (answer.status === "invalid") refuse(answer.problems)
    else setFailure(answer.status in copy.failures ? answer.status : "failed")
  }

  /** A field's problem goes away as soon as it is answered. */
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement
    if (name in problems) setProblems((all) => ({ ...all, [name]: undefined }))
    follow(valuesOf(event.currentTarget))
  }

  const { max } = TESTIMONIAL_LIMITS.quote
  const quoteProblem = problemText(copy, "quote", problems)
  const sending = state === "sending"

  return (
    <form
      ref={form}
      // Never the address bar, whatever happens before the page is ready.
      method="post"
      noValidate
      onSubmit={onSubmit}
      onInput={onInput}
      aria-busy={state !== "idle"}
      className="grid grid-cols-1 gap-5"
    >
      <div
        inert={sending}
        // `grid-cols-1` everywhere: a long word would widen a column of its own.
        className="grid grid-cols-1 gap-5 [&_input]:scroll-mt-10 [&_textarea]:scroll-mt-32"
      >
        <div className="grid grid-cols-1 gap-1.5">
          <Textarea
            id={quoteId}
            name="quote"
            size="xl"
            required
            rows={3}
            maxLength={max}
            aria-invalid={quoteProblem ? true : undefined}
            aria-describedby={`${leadId} ${noteId}-quote`}
            className={cn(fieldClassName, "min-h-26 lg:min-h-24")}
          />
          <p
            id={`${noteId}-quote`}
            className={quoteProblem ? problemClassName : noteClassName}
          >
            {quoteProblem ??
              fill(copy.count, { n: countCharacters(written.quote), max })}
          </p>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 sm:gap-x-6">
          <div className="grid content-start justify-items-center gap-1.5">
            <label className="relative grid cursor-pointer justify-items-center gap-1.5 text-small font-semibold">
              {copy.photoLabel}
              <input
                ref={picker}
                type="file"
                accept="image/*"
                onChange={pick}
                aria-invalid={badPhoto ? true : undefined}
                aria-describedby={badPhoto ? `${noteId}-photo` : undefined}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "grid size-24 place-items-center overflow-hidden rounded-full border border-input bg-[#fff] text-muted-foreground transition-colors peer-focus-visible:border-ring peer-focus-visible:ring-2 peer-focus-visible:ring-ring/30 hover:text-foreground dark:bg-surface",
                  state === "reading" && "motion-safe:animate-pulse"
                )}
              >
                {written.photo ? (
                  <img
                    src={written.photo}
                    alt={copy.photoAlt}
                    className="size-full object-cover"
                  />
                ) : (
                  <HugeiconsIcon
                    icon={CameraAdd01Icon}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="size-7"
                  />
                )}
              </span>
            </label>
            {written.photo ? (
              <button
                type="button"
                onClick={() => {
                  setPhoto(null)
                  picker.current?.focus()
                }}
                className="text-action -my-1.5 px-2"
              >
                {copy.photoRemove}
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 content-start gap-4">
            <Field
              label={copy.nameLabel}
              problem={problemText(copy, "name", problems)}
              name="name"
              autoComplete="name"
              autoCapitalize="words"
            />
            <Field
              label={copy.roleLabel}
              problem={problemText(copy, "role", problems)}
              name="role"
              placeholder={copy.rolePlaceholder}
              autoComplete="organization-title"
            />
          </div>
          {badPhoto ? (
            <p
              id={`${noteId}-photo`}
              role="alert"
              className={cn(problemClassName, "col-span-full")}
            >
              {copy.problems.photo}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <label className="flex cursor-pointer gap-3 text-small leading-snug">
            <input
              type="checkbox"
              name="consent"
              required
              // Browsers tick it again on a reload if they are let.
              autoComplete="off"
              aria-invalid={problems.consent ? true : undefined}
              aria-describedby={
                problems.consent ? `${noteId}-consent` : undefined
              }
              className="size-6 shrink-0 cursor-pointer rounded-sm accent-purple aria-invalid:ring-2 aria-invalid:ring-destructive"
            />
            <span>{copy.consent}</span>
          </label>
          {problems.consent ? (
            <p id={`${noteId}-consent`} className={problemClassName}>
              {copy.problems.consent}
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
        aria-disabled={state === "idle" ? undefined : true}
        className="btn min-h-12 scroll-mb-5 justify-self-start px-6 aria-disabled:pointer-events-none aria-disabled:opacity-55 max-sm:w-full"
      >
        {sending ? copy.submitting : copy.submit}
      </button>
    </form>
  )
}

export { TestimonialForm }
