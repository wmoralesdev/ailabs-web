import type { TestimonialContent } from "./types"

/** Copy of `/en/testimonio`. The Spanish module is written first. */
export const testimonialEn: TestimonialContent = {
  metaTitle: "What did you take away from the workshop?",
  metaDescription:
    "Tell us in one or two sentences what you took away from an Ai Labs workshop. You can add your photo, and we read it before it goes on the site.",
  headline: "What did you take away from the workshop?",
  lead: "One or two sentences are enough. If you already use it at work, tell us how.",
  count: "{n} of {max}",
  photoLabel: "Photo (optional)",
  photoAlt: "Your photo, already added",
  photoRemove: "Remove",
  nameLabel: "First and last name",
  roleLabel: "What do you do?",
  rolePlaceholder: "Role and company",
  consent:
    "I am of legal age and I agree that Ai Labs may publish what I put here, photo included, on its site and social media. I can ask for it to be removed whenever I want.",
  submit: "Send testimonial",
  submitting: "Sending",
  problems: {
    missing: "This is missing.",
    short: "Write at least {min} characters.",
    long: "It has to fit in {max} characters.",
    photo: "We could not open that photo. Try another one.",
    consent: "We need your permission to publish it.",
  },
  failures: {
    failed: "It could not be sent. What you wrote is still here; try again.",
    photo:
      "The photo could not be saved. Try again, or remove it and send only the text.",
    unavailable:
      "We cannot receive testimonials right now. Save your text and try again later.",
    limited:
      "A lot of them are coming in at once. Save your text and try again in an hour.",
  },
  posterInvite: "Write and see it here",
  posterName: "Your name",
  posterRole: "What you do",
  sentTitle: "Thank you, {name}",
  sentBody:
    "We read it before publishing it. If you want to change or remove it later, write to whoever sent you the link.",
  sentCta: "See events",
}
