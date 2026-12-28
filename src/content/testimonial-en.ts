import type { TestimonialContent } from "./types"

/** Copy of `/en/testimonio`. The Spanish module is written first. */
export const testimonialEn: TestimonialContent = {
  metaTitle: "Tell us how it went",
  metaDescription:
    "Leave a testimonial about an event, a workshop or a project with Ai Labs. It takes two minutes and we read it before it goes on the site.",
  eventMetaTitle: "{event}: tell us how it went",
  headline: "Tell us how it went",
  lead: "If you joined an event, a workshop or a project with us, your experience helps someone else decide. It takes two minutes.",
  eventLabel: "Which one were you part of?",
  eventPlaceholder: "Pick an option",
  otherEvent: "Another event or workshop",
  companyWork: "A project or training at my company",
  quoteLabel: "Your experience",
  quoteHint:
    "What you wanted to solve, what you took away and what changed after, in your own words.",
  quoteCount: {
    empty: "Between {min} and {max} characters",
    short: "{n} of at least {min}",
    ok: "{n} of {max}",
    long: "{n} of {max}, trim it a little",
  },
  nameLabel: "First and last name",
  roleLabel: "What do you do?",
  roleHint: "It goes next to your name. For example, sales manager.",
  emailLabel: "Email",
  emailHint:
    "Not published. We only use it if something needs correcting with you.",
  linkedinLabel: "LinkedIn (optional)",
  linkedinHint:
    "It helps us confirm who is writing. We do not publish it without asking you.",
  consent:
    "I am of legal age and I agree that Ai Labs may publish this text, with my name and what I do, on its site and social media. I can ask for it to be changed or removed whenever I want.",
  submit: "Send testimonial",
  submitting: "Sending",
  problems: {
    missing: "This is missing.",
    event: "Tell us which one it was.",
    short: "Write at least {min} characters.",
    long: "It has to fit in {max} characters.",
    email: "Check the email address.",
    linkedin:
      "Paste the link to your profile, like linkedin.com/in/your-name, or leave it empty.",
    consent: "We need your permission to publish it.",
  },
  failures: {
    failed: "It could not be sent. What you wrote is still here; try again.",
    unavailable:
      "We cannot receive testimonials right now. Save your text and try again later.",
    limitedByEmail:
      "We already have three testimonials from this email today. Save your text and try again tomorrow.",
    limitedByTotal:
      "A lot of them are coming in at once. Save your text and try again in an hour.",
  },
  posterInvite: "Write and see it here",
  posterName: "Your name",
  posterRole: "What you do",
  sentTitle: "Thank you, {name}",
  sentBody:
    "We have it. We read it before publishing it and, if something needs correcting, we will write to you at {email}.",
  sentCta: "See events",
}
