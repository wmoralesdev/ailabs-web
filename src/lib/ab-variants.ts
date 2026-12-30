/**
 * Design decisions to compare on the page, only in development. Each one puts
 * `data-ab-<id>` on `<html>` with the chosen option, and the CSS of the
 * component reads it. The first option is what ships: it needs no attribute.
 */
type Experiment = {
  id: string
  label: string
  /** The element whose entrance "Repetir entrada" plays again. */
  replay?: string
  options: ReadonlyArray<{ id: string; label: string }>
}

const EXPERIMENTS: ReadonlyArray<Experiment> = [
  {
    id: "cta",
    label: "Botón del cover",
    replay: ".cover-cta",
    options: [
      { id: "solid", label: "Blanco sólido" },
      { id: "glass", label: "Vidrio como el menú" },
      { id: "drop", label: "Gota de vidrio que se vuelve blanca" },
    ],
  },
]

const storageKey = (id: string) => `ab:${id}`

function readVariant(experiment: Experiment) {
  const stored = localStorage.getItem(storageKey(experiment.id))
  return experiment.options.some((option) => option.id === stored)
    ? stored!
    : experiment.options[0].id
}

function applyVariant(experiment: Experiment, option: string) {
  localStorage.setItem(storageKey(experiment.id), option)
  document.documentElement.setAttribute(`data-ab-${experiment.id}`, option)
}

const REPLAY_STYLE =
  "[data-ab-replay], [data-ab-replay] *, [data-ab-replay]::before, [data-ab-replay]::after, [data-ab-replay] *::before, [data-ab-replay] *::after { animation: none !important }"

/**
 * Plays the entrance of an element again, from just before it starts. A CSS
 * animation that has finished is gone, so they are all taken off and put back.
 */
function replayEntrance(selector: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) return
  if (!document.getElementById("ab-replay")) {
    const style = document.createElement("style")
    style.id = "ab-replay"
    style.textContent = REPLAY_STYLE
    document.head.append(style)
  }
  element.setAttribute("data-ab-replay", "")
  void element.offsetWidth
  element.removeAttribute("data-ab-replay")
  const animations = element
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSAnimation)
  if (animations.length === 0) return
  const start = Math.min(
    ...animations.map((animation) => {
      const delay = animation.effect?.getTiming().delay
      return typeof delay === "number" ? delay : 0
    })
  )
  for (const animation of animations) {
    animation.currentTime = Math.max(0, start - 250)
  }
}

/**
 * The option is put on the page after it has loaded, so the animations it
 * brings start later than the rest of the entrance. This gives them all the
 * start of the earliest one, as if the option had been there from the first
 * paint.
 */
async function alignEntrance(selector: string) {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) return
  const animations = element
    .getAnimations({ subtree: true })
    .filter((animation) => animation instanceof CSSAnimation)
  await Promise.all(animations.map((animation) => animation.ready))
  const starts = animations
    .map((animation) => animation.startTime)
    .filter((start) => typeof start === "number")
  if (starts.length === 0) return
  const first = Math.min(...starts)
  for (const animation of animations) animation.startTime = first
}

export {
  EXPERIMENTS,
  alignEntrance,
  applyVariant,
  readVariant,
  replayEntrance,
}
export type { Experiment }
