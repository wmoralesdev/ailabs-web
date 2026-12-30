import { useEffect, useId, useRef, useState } from "react"
import type { ComponentProps, FormEvent, ReactNode, RefObject } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { BookerContent, Locale } from "@/content"
import { BOOKING_ROLE_OPTIONS, BOOKING_TOPIC_OPTIONS } from "@/content/booking"
import type { BookingTopic } from "@/content/booking"
import { trackBooking } from "@/lib/analytics"
import { BookingError, createBooking } from "@/lib/cal-booking"
import type { BookingResult } from "@/lib/cal-booking"
import { cn } from "@/lib/utils"

type BookingFormProps = {
  calLink: string
  copy: BookerContent
  locale: Locale
  slot: string
  timeZone: string
  topic?: BookingTopic
  onBack: () => void
  onBooked: (result: BookingResult, email: string) => void
  onRejected: () => void
}

/**
 * 16px type, so phones do not zoom into a field. Translucent on the glass,
 * with the cover's white for the focus.
 */
const fieldClassName =
  "rounded-lg border-snow/24 bg-snow/6 text-base text-snow focus-visible:border-snow focus-visible:ring-snow/25 md:text-base dark:bg-snow/6"

/** What is wrong, by field name. */
type Problems = Partial<Record<string, string>>

/**
 * The short form, once a time is picked. Every question is one the cal.com
 * event requires. A missing answer is named under its own field and the first
 * one takes the focus.
 */
function BookingForm({
  calLink,
  copy,
  locale,
  slot,
  timeZone,
  topic,
  onBack,
  onBooked,
  onRejected,
}: BookingFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [problems, setProblems] = useState<Problems>({})
  const form = useRef<HTMLFormElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const nameField = useRef<HTMLInputElement>(null)

  // The time the visitor clicked is gone from the page; continue in the form.
  // On a touch screen that is its heading: the first field would open the
  // keyboard over everything else.
  useEffect(() => {
    const touch =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches
    const target = touch ? title.current : nameField.current
    target?.focus({ preventScroll: true })
  }, [])

  const focusField = (name: string) =>
    form.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()

  const findProblems = (target: HTMLFormElement) => {
    const found: Problems = {}
    for (const control of target.elements) {
      if (
        !(
          control instanceof HTMLInputElement ||
          control instanceof HTMLTextAreaElement
        ) ||
        control.validity.valid ||
        control.name in found
      ) {
        continue
      }
      found[control.name] =
        control.type === "radio"
          ? copy.missingChoice
          : control.validity.valueMissing
            ? copy.missingField
            : control.name === "phone"
              ? copy.phoneInvalid
              : copy.emailInvalid
    }
    return found
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const found = findProblems(event.currentTarget)
    setProblems(found)
    setError("")
    const first = Object.keys(found)[0]
    if (first) {
      focusField(first)
      return
    }
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? "").trim()
    setSubmitting(true)
    try {
      const result = await createBooking(calLink, {
        start: slot,
        name: text("name"),
        email: text("email"),
        company: text("company"),
        topic: text("topic"),
        role: text("role"),
        phone: text("phone"),
        notes: text("notes"),
        timeZone,
        language: locale,
      })
      onBooked(result, text("email"))
      trackBooking(text("topic"))
    } catch (failure) {
      if (failure instanceof BookingError && failure.rejected) {
        onRejected()
        return
      }
      setSubmitting(false)
      if (failure instanceof BookingError && failure.field === "phone") {
        setProblems({ phone: copy.phoneInvalid })
        focusField("phone")
        return
      }
      setError(copy.failed)
    }
  }

  /** A field's problem goes away as soon as it is answered. */
  const onInput = (event: FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement
    if (problems[name]) setProblems((all) => ({ ...all, [name]: undefined }))
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="text-action hover:[&>svg]:-translate-x-0.5"
        >
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={2}
            className="size-4"
            aria-hidden
          />
          {/* A text node is not `:last-child`; the span keeps the arrow still. */}
          <span>{copy.changeTime}</span>
        </button>
        <h2
          ref={title}
          tabIndex={-1}
          className="display text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] text-snow outline-none"
        >
          {copy.formTitle}
        </h2>
      </div>

      <form
        ref={form}
        noValidate
        onSubmit={onSubmit}
        onInput={onInput}
        aria-busy={submitting}
        className="booking-glass grid gap-[1.125rem]"
      >
        <div className="grid gap-x-4 gap-y-[1.125rem] sm:grid-cols-2">
          <Field
            fieldRef={nameField}
            label={copy.nameLabel}
            problem={problems.name}
            name="name"
            autoComplete="name"
            placeholder={copy.namePlaceholder}
          />
          <Field
            label={copy.companyLabel}
            problem={problems.company}
            name="company"
            autoComplete="organization"
            placeholder={copy.companyPlaceholder}
          />
          <Field
            label={copy.emailLabel}
            problem={problems.email}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={copy.emailPlaceholder}
          />
          <Field
            label={copy.phoneLabel}
            problem={problems.phone}
            hint={copy.phoneHint}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            // Digits, spaces and the usual separators, eight characters or
            // more. Browsers compile `pattern` with the `v` flag, which wants
            // every punctuator in a class escaped.
            pattern={String.raw`\+?[0-9][0-9 \(\)\.\-]{6,}[0-9]`}
            placeholder={copy.phonePlaceholder}
          />
        </div>

        <Chips
          legend={copy.roleLabel}
          name="role"
          problem={problems.role}
          options={BOOKING_ROLE_OPTIONS.map((option) => ({
            value: option.value,
            label: copy.roles[option.key],
          }))}
        />
        <Chips
          legend={copy.topicLabel}
          name="topic"
          problem={problems.topic}
          options={BOOKING_TOPIC_OPTIONS.map((option) => ({
            value: option.value,
            label: copy.topics[option.key],
            checked: topic === option.key,
          }))}
        />

        <Labelled label={copy.notesLabel} problem={problems.notes}>
          {(props) => (
            <Textarea
              {...props}
              name="notes"
              size="xl"
              required
              maxLength={1000}
              className={cn(fieldClassName, "min-h-21")}
              placeholder={copy.notesPlaceholder}
            />
          )}
        </Labelled>

        {error ? (
          <p role="alert" className="text-small font-semibold text-destructive">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="submit"
            disabled={submitting}
            className="btn min-h-12 px-6 max-sm:w-full"
          >
            {submitting ? copy.submitting : copy.submit}
          </button>
          <p className="flex-[1_1_12rem] text-small text-muted-foreground">
            {copy.submitNote}
          </p>
        </div>
      </form>
    </div>
  )
}

type LabelledProps = {
  label: string
  hint?: string
  problem?: string
  children: (props: {
    id: string
    "aria-invalid"?: true
    "aria-describedby"?: string
  }) => ReactNode
}

/** A label over its control, with the hint or what is wrong under it. */
function Labelled({ label, hint, problem, children }: LabelledProps) {
  const id = useId()
  const note = problem ?? hint
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-semibold">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": problem ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note ? (
        <p
          id={`${id}-note`}
          className={`text-[0.8125rem] leading-snug ${problem ? "font-semibold text-destructive" : "text-muted-foreground"}`}
        >
          {note}
        </p>
      ) : null}
    </div>
  )
}

function Field({
  label,
  hint,
  problem,
  fieldRef,
  ...input
}: Omit<LabelledProps, "children"> & {
  fieldRef?: RefObject<HTMLInputElement | null>
} & Omit<ComponentProps<"input">, "size" | "ref">) {
  return (
    <Labelled label={label} hint={hint} problem={problem}>
      {(props) => (
        <Input
          ref={fieldRef}
          {...input}
          {...props}
          size="xl"
          required
          className={cn(fieldClassName, "h-12")}
        />
      )}
    </Labelled>
  )
}

type ChipsProps = {
  legend: string
  name: string
  problem?: string
  options: Array<{ value: string; label: string; checked?: boolean }>
}

/** One required pick among a few short options. */
function Chips({ legend, name, problem, options }: ChipsProps) {
  const id = useId()
  return (
    <fieldset
      className="min-w-0"
      aria-describedby={problem ? `${id}-note` : undefined}
    >
      <legend className="mb-2 text-small font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="press relative inline-flex min-h-11 items-center rounded-full bg-snow/10 px-4 py-2 text-small leading-tight font-medium transition-[background-color,color,transform] hover:bg-snow/20 has-checked:bg-snow has-checked:text-night focus-within:has-focus-visible:outline-3 focus-within:has-focus-visible:outline-offset-2 focus-within:has-focus-visible:outline-snow"
          >
            {/* Over the whole chip, so every part of it is the control. */}
            <input
              type="radio"
              name={name}
              value={option.value}
              required
              defaultChecked={option.checked}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            {option.label}
          </label>
        ))}
      </div>
      {problem ? (
        <p
          id={`${id}-note`}
          className="mt-1.5 text-[0.8125rem] leading-snug font-semibold text-destructive"
        >
          {problem}
        </p>
      ) : null}
    </fieldset>
  )
}

export { BookingForm }
