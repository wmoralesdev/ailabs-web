import { useId } from "react"
import type { ComponentProps, ReactNode, RefObject } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** 16px type, so phones do not zoom into a field. */
const fieldClassName =
  "rounded-lg bg-[#fff] text-base md:text-base dark:bg-surface"

/** What goes under a field: a hint, or what is wrong with it. */
const noteClassName = "text-[0.8125rem] leading-snug text-muted-foreground"
const problemClassName =
  "text-[0.8125rem] leading-snug font-semibold text-destructive"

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
          className={problem ? problemClassName : noteClassName}
        >
          {note}
        </p>
      ) : null}
    </div>
  )
}

/** One line to write in. */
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

export { Field, Labelled, fieldClassName, noteClassName, problemClassName }
