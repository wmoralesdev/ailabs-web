import { useId } from "react"
import type { ComponentProps, ReactNode, RefObject } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

/** 16px type, so phones do not zoom into a field. */
const fieldClassName =
  "rounded-lg bg-[#fff] text-base md:text-base dark:bg-surface"

const problemClassName =
  "text-[0.8125rem] leading-snug font-semibold text-destructive"

type LabelledProps = {
  label: string
  /** What to write, over the control so the keyboard does not hide it. */
  guide?: string
  hint?: string
  problem?: string
  children: (props: {
    id: string
    "aria-invalid"?: true
    "aria-describedby"?: string
  }) => ReactNode
}

/** A label over its control, with the hint or what is wrong under it. */
function Labelled({ label, guide, hint, problem, children }: LabelledProps) {
  const id = useId()
  const note = problem ?? hint
  const describedBy = [guide && `${id}-guide`, note && `${id}-note`]
    .filter(Boolean)
    .join(" ")
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-semibold">
        {label}
      </label>
      {guide ? (
        <p
          id={`${id}-guide`}
          className="-mt-0.5 text-[0.8125rem] leading-snug text-muted-foreground"
        >
          {guide}
        </p>
      ) : null}
      {children({
        id,
        "aria-invalid": problem ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {note ? (
        <p
          id={`${id}-note`}
          className={
            problem
              ? problemClassName
              : "text-[0.8125rem] leading-snug text-muted-foreground"
          }
        >
          {note}
        </p>
      ) : null}
    </div>
  )
}

/** One line to write in. It is required unless it says otherwise. */
function Field({
  label,
  hint,
  problem,
  fieldRef,
  ...input
}: Omit<LabelledProps, "children" | "guide"> & {
  fieldRef?: RefObject<HTMLInputElement | null>
} & Omit<ComponentProps<"input">, "size" | "ref">) {
  return (
    <Labelled label={label} hint={hint} problem={problem}>
      {(props) => (
        <Input
          ref={fieldRef}
          required
          {...input}
          {...props}
          size="xl"
          className={cn(fieldClassName, "h-12")}
        />
      )}
    </Labelled>
  )
}

export { Field, Labelled, fieldClassName, problemClassName }
