import { useEffect, useState } from "react"
import {
  Cancel01Icon,
  RepeatIcon,
  TestTube01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import {
  EXPERIMENTS,
  alignEntrance,
  applyVariant,
  readVariant,
  replayEntrance,
} from "@/lib/ab-variants"
import type { Experiment } from "@/lib/ab-variants"

/**
 * A floating button, in development only, that switches between the options
 * of each experiment in `ab-variants.ts`. The choice is kept in localStorage.
 */
function AbSwitcher() {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState<Record<string, string>>({})

  useEffect(() => {
    const initial: Record<string, string> = {}
    for (const experiment of EXPERIMENTS) {
      initial[experiment.id] = readVariant(experiment)
      applyVariant(experiment, initial[experiment.id])
      if (experiment.replay) void alignEntrance(experiment.replay)
    }
    setChosen(initial)
  }, [])

  const choose = (experiment: Experiment, option: string) => {
    applyVariant(experiment, option)
    setChosen((current) => ({ ...current, [experiment.id]: option }))
    // The new option brings its own animations: show its entrance at once.
    const { replay } = experiment
    if (replay) requestAnimationFrame(() => replayEntrance(replay))
  }

  return (
    <div className="fixed bottom-4 left-4 z-[100] font-sans text-sm">
      {open ? (
        <div
          role="dialog"
          aria-label="A/B"
          className="w-72 rounded-2xl border border-border bg-surface p-4 text-ink shadow-2xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="font-semibold">A/B</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar"
              className="grid size-8 place-items-center rounded-full hover:bg-ink/10"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </button>
          </div>
          {EXPERIMENTS.map((experiment) => (
            <fieldset key={experiment.id} className="space-y-1.5">
              <legend className="mb-2 text-xs font-medium text-muted-foreground uppercase">
                {experiment.label}
              </legend>
              {experiment.options.map((option, index) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={chosen[experiment.id] === option.id}
                  onClick={() => choose(experiment, option.id)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-ink/5 aria-pressed:bg-purple aria-pressed:text-on-purple"
                >
                  <span className="font-mono text-xs opacity-60">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option.label}
                </button>
              ))}
              {experiment.replay ? (
                <button
                  type="button"
                  onClick={() => replayEntrance(experiment.replay!)}
                  className="mt-1 flex items-center gap-2 px-3 py-2 text-purple-ink hover:underline"
                >
                  <HugeiconsIcon icon={RepeatIcon} size={16} />
                  Repetir entrada
                </button>
              ) : null}
            </fieldset>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir A/B"
          className="grid size-12 place-items-center rounded-full bg-purple text-on-purple shadow-xl transition-transform hover:scale-105"
        >
          <HugeiconsIcon icon={TestTube01Icon} size={22} />
        </button>
      )}
    </div>
  )
}

export { AbSwitcher }
