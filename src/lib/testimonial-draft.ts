import type { TestimonialText } from "@/lib/testimonial"

/**
 * What is written and not sent yet. It stays in the tab because a phone can
 * load the page again when someone goes to the camera or to another app and
 * comes back. The photo and the permission are not in it.
 */
const KEY = "ailabs-testimonio"

export const DRAFT_FIELDS = [
  "quote",
  "name",
  "role",
] as const satisfies ReadonlyArray<TestimonialText>

export type TestimonialDraft = Partial<Record<TestimonialText, string>> & {
  /** The last try: the same testimonial sent again keeps its id. */
  attempt?: { id: string; content: string }
}

/** Storage can be off, or full. Then the draft lasts as long as the page. */
export function readDraft(): TestimonialDraft {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as TestimonialDraft
  } catch {
    return {}
  }
}

export function saveDraft(draft: TestimonialDraft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // Nothing to do: what is written is still in the fields.
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // It was never saved.
  }
}
