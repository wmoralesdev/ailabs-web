import type { TestimonialField } from "@/lib/testimonial"

/**
 * What is written and not sent yet. It stays in the tab because WhatsApp's
 * browser loads the page again when someone goes to another app and comes back.
 * The permission is not in it: that box is ticked by hand every time.
 */
const KEY = "ailabs-testimonio"

export const DRAFT_FIELDS = [
  "event",
  "quote",
  "name",
  "role",
  "email",
  "linkedin",
] as const satisfies ReadonlyArray<TestimonialField>

export type TestimonialDraft = Partial<
  Record<(typeof DRAFT_FIELDS)[number], string>
> & {
  /** The event of the link it was written from, if it had one. */
  linked?: string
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
