# Ai Labs Web

Durable working brief for agents in this repository. Keep it short and
stable. Current implementation details belong in code, not in parallel
planning documents.

## Source of truth

- Product, brand and copy invariants live in this file.
- The approved narrative and section map is `docs/narrativa-y-mapa.md`; the
  copy decks `docs/copy-es.md` and `docs/copy-en.md` are the reviewable
  mirror of the content modules, and `docs/formatos-referencia.md` is the
  research behind the training formats. Change the deck and the module
  together.
- Customer-facing copy lives in `src/content/es.ts`, `src/content/en.ts`,
  `src/content/service-pages-{es,en}.ts`, `src/content/event-pages-{es,en}.ts`;
  the shared contract is `src/content/types.ts`. Length budgets and voice are enforced by
  `pnpm copy:check` (`scripts/copy-length.ts`).
- Design tokens, theme mappings and global utilities live in
  `src/styles.css`. Layout and behavior live in `src/components` and
  `src/routes`.
- `audit.md` is a stale audit of a layout that no longer exists. Do not treat
  it as a specification.

When this file and the implementation disagree, inspect the recent code and
git history before acting. Do not revive a retired layout, route or copy
direction because an old plan or commit mentions it.

## Product

Ai Labs is a private company in San Salvador, El Salvador. It designs and
implements AI automations and custom software for companies, opens every
engagement with a free 30-minute diagnostic, and trains business teams on
their own work. It works with companies across El Salvador and abroad.

**The buyer** is the person who decides in a company of roughly 20 to 300
people: owner, general manager, operations, sales or finance manager. Their
processes live in WhatsApp, Excel, email and systems that do not talk to each
other. Every page speaks to that person, except `/events` and `/community`.

**Three offers for that buyer:**

- **Automatización y software a medida** (`/automatizacion-ia-el-salvador`):
  connect the tools the company already uses, automate the repetitive work,
  build what is missing; human review, integrations, documentation, handoff.
- **Diagnóstico de IA** (`/consultoria-de-ia-el-salvador`): the free
  30-minute diagnostic, by video call or in person, then a process review
  with the team, a prioritized improvement, scope and quote, and a short plan.
- **Capacitación para equipos** (`/capacitacion-ia-el-salvador`): Learning
  Day (4 hours in-company), Build Day (one day, open multi-company cohort,
  prototype and business case), Bootcamp (two days or more, in-company), and
  the public workshops.

**Events are the funnel, not the target.** `/events` lists the Luma
calendar with two tracks: leaders (desayuno ejecutivo, masterclass, demo
day) and builders (labs, meetups, hackathons). The WhatsApp community lives
there and on `/community`. Students and builders are the audience of the
events, not the reader of the site. A career bootcamp for developers is a
future product with its own landing; it does not appear on the site.

**Facts the owner confirmed on 2026-11-01.** The diagnostic is free. No
prices, no "precio cerrado" and no time ranges are published: copy says
"alcance y cotización antes de empezar". Post-delivery support is negotiated
per tool. Client data stays in the client's accounts. The community
programs (copy: "somos miembros de los programas de comunidad", never
"embajadores") are SpaceXAI, OpenAI, Codex, Cognition, Cursor, Mistral, ElevenLabs
and Notion; Claude is a tool we work with, not one of those programs. The only
public number about the company is "más de 60 eventos de IA desde 2025". An
event page may print that event's own figures, taken from the owner's Luma
report of 2026-12-24: attendance only where check-in was complete or the owner
gave the figure (the Cursor Hackathon's 136), never added up across events.
Never publish "personas formadas", "empresas
representadas", client names taken from attendee emails, or any metric the
owner has not confirmed.

## Brand and content

- The name and the lockup are **Ai Labs**, the wordmark outlined from Plus
  Jakarta Sans 600. The favicon is the mark alone.
- No sub-brands. Academy, Agentic and Aperture are retired and must not
  return in copy, code identifiers for new work, or navigation. Format
  names (Learning Day, Build Day, Bootcamp, Masterclass) are allowed because
  business readers already use them, and each one carries its description.
- Voice: first person plural ("somos", "hacemos", "we"), voseo in Spanish
  ("agendá", "contanos"), direct, concrete, no hype. Nothing defensive: the
  site never explains what it is not, and the old disclaimer about the
  national AI agency stays gone. One place name per block, not per sentence.
  No em or en dashes as connectors, no triads by habit, no section titles
  ending in a period. `public/llms.txt` is written for machines and stays in
  the third person.
- SEO lives in four slots per page: title, meta description, H1 and the first
  FAQ. Everything else is written for the buyer. The queries kept, one per
  page, are pinned in `src/content/first-place-queries.test.ts`. The home
  title is brand plus offers so it does not compete with the consulting page.
- Length budgets, enforced for both languages: H1 55 characters, lead 160,
  section title 40, card line 120, step body 100, FAQ answer 220, at most
  five FAQs per page, meta title 60, meta description 110 to 160. Siblings
  shown side by side stay within a 1.6x ratio of each other.
- English and Spanish stay in parity: same structure, same counts, Spanish
  written first.
- FAQ answers stay visible on the page and are the same text as the
  `FAQPage` JSON-LD and the `llms.txt` FAQ.
- Imagery: real Ai Labs photos only where people are the point (training,
  events). Service openings print the Ai Labs mark as halftone instead of a
  photo, and the booking page prints the chosen date. Photos are chosen by the owner. No generic robot,
  neon-brain, server-room or AI-gradient imagery; reuse `public/brand`
  assets as they are. The liquid art of the home's cover is the owner's choice
  and the only one of its kind. Event photos go up as the owner sends them; only
  selfies that came out mirrored are flipped back.

## Current application

- Shared chrome is a flat sticky header (`SiteHeader`): lockup, a Services
  menu with the three service pages, Eventos, theme, locale and one
  "Agendar diagnóstico" button to `/agendar`. The footer is a rounded sheet in
  the fixed `--brand-sheet` dark grey, the same in both themes, revealed from
  under the page and ending in the translucent "get curious" line. The 404
  (`SiteNotFound`) is a lilac poster with its number printed as live halftone,
  in the page's language and inside the chrome; it offers home and booking.
  Unknown URLs reach it through `_site/$locale` and `en/$`.
- Locale is in the URL. Spanish is the default at the unprefixed paths;
  English lives under `/en/…` with the same slugs. Unprefixed URLs always
  return Spanish, including to crawlers; `/es/*` 301s to the unprefixed
  path. Each page publishes reciprocal `hreflang` (`es`, `en`, `x-default`
  to Spanish) and a self-canonical.
- The home's cover (`home-cover.tsx`, `home-cover.css`, `cover-motion.ts`) keeps
  the look, the copy and the timing the owner approved on 2026-12-28: a dark
  rounded panel, one screen tall, where liquid art pours in for three seconds
  and then never stops, with a glass menu of its own (services, events,
  language). The site's header stays out until the cover has left the screen
  (`data-cover`). The logo is never glass or liquid: the art goes behind it.
  The art is video made beforehand, an entrance and a loop that starts where
  the entrance ends, each one wide and tall and in AV1 and H.264
  (`src/assets/cover`), over a still for reduced motion, data saving, blocked
  autoplay and no JavaScript. The server prints the source of `startCover` in
  the page, so it starts with the first paint; its body cannot use anything
  from outside. With a mouse, `cover-liquid.ts` then draws the same art live
  with Three.js so it answers the pointer (the owner asked for it on
  2026-12-29). It loads after the entrance has what it needs, follows the
  video's clock, and takes its place only after it has run smoothly for a
  moment; it sets its own resolution by the time of the graphics card and gives
  the cover back to the video when it cannot keep up. Phones, reduced motion,
  data saving and browsers without WebGL 2 keep the video or the still. Its
  shader and its numbers are the ones the videos were rendered with: change one
  and render the other. The halftone hero that was here (`HomeHero`) stays on
  `/events`, `/community` and `/brand`, and is what this file calls the home
  hero.
- The home (`/`) has six sections, in this order: Cover (flat logo, headline,
  lead and one CTA over the liquid art), Ambassadors (programs as halftone
  marks, "y trabajamos con" Claude, one sentence, one number), Offers (a
  bento of three text cells and pure-halftone cells, no photos), Method
  (three steps, `#metodo`), FAQ (five visible answers), Booking tile
  (`/agendar`). No problem section, no team block, no photo bands.
- The three service pages share `src/components/marketing/service-page.tsx`
  and the `servicePages` content: an opening built like the home hero
  (eyebrow, H1 entering word by word, lead, CTA; beside them the
  real photo on training, the live halftone mark with its story on the other
  two), who it is for and not for, what it includes
  (the formats on training), how it works in three steps, an optional real
  example, five FAQs whose first answer is the definition, booking and the
  two related pages plus events. Paths and ids are `src/lib/service-pages.ts`.
- `/events` reuses the home hero with its own copy, then the two tracks, the
  list of the biggest events, the photo marquee, the current month from Luma,
  the WhatsApp community block (`COMMUNITY_WHATSAPP_URL`) and the bridge to
  the diagnostic. Each row of that list carries the event's photo; from `lg`
  the photo and the figure of the row under the pointer or the focus stand
  beside the list instead (`event-highlights.tsx`).
- `/events/<slug>` tells how one finished event went, only for the ones that
  drew the most people or left results to show; the rest stay on Luma. One
  template (`src/components/events/event-page.tsx`): the opening, with the
  event's figure printed as live halftone under its first photo; what happened
  in three tiles, each a photo or a print on the lilac poster, and the photos
  left over; the `ledger`, each kind in its own form (talks as a wall of
  posters, finalists as a podium, the editions of a series with a photo of
  each); what the people who signed up answered; three other events; and the
  home's booking tile with the page's words. No section is a bare list of
  text: the owner turned that down. Paths and order are
  `src/lib/event-pages.ts`; figures, Luma ids, links, photos and what each tile
  or row shows are `src/content/event-pages.ts`, with the pictures to print in
  `src/lib/halftone-glyphs.ts`; the words are `event-pages-{es,en}.ts`, loaded
  only by these routes and `/events`, so they stay out of `SiteContent`. The
  photos live in `public/events/<slug>/` (`focus` says what a crop keeps)
  beside two copies of the first one: `share.jpg`, 1200x630 for link previews,
  and `thumb.webp`, 480x360 for the lists on phones. A new page also goes in
  `public/sitemap.xml`, `public/llms.txt` and the decks. The retired
  microsites do not come back as event pages.
- `/community` is the home hero with its own copy: the WhatsApp group
  (`COMMUNITY_WHATSAPP_URL`) as the primary button, "Ver eventos" beside it
  and the approval note under them. Nothing else on the page, and it is not
  in the header. The community search aliases 301 there.
- `/agendar` is the booking page, and the booker is the whole of it. From
  `lg` it is one screen: at the left the H1 entering word by word, the lead,
  and four weeks of days beside the times of the chosen one, grouped in
  morning, afternoon and evening; at the right a sticky lilac poster as tall
  as the screen with that day's number printed as live halftone
  (`HalftoneFigure`), the weekday, the month and the event's facts. The
  calendar rolls by weeks, not months: it opens on the first week with times,
  runs Monday to Friday and adds the weekend only when a time falls on it.
  Picking a time goes straight to the form (problems are named under each
  field); the poster stays as the summary and prints a tick on the
  confirmation before going back to the date. Below `lg` the poster is a band
  between the lead and the days (the times beside them from `md`; a phone
  shows three weeks over them), and leads the form and the confirmation. There is no eyebrow, no
  list of steps and no 12/24 hour switch.
  The booker (`src/components/campaign/booker.tsx`, with `booking-days`,
  `booking-form` and `booking-poster` beside it) sits over
  the cal.com event `BOOKING_CAL_LINK` in `src/content/booking.ts` (one event,
  `walter-ailabs/diagnostico`, for the three offers). There is no iframe: the
  days, the times and the short form are ours, and
  `src/lib/cal-booking.ts` reads slots from and posts the booking to cal.com's
  public API v2 (no key, nothing stored here); cal.com sends the invitation.
  Service pages link with `?tema=automatizacion`, `?tema=consultoria` or
  `?tema=capacitacion`, and `BOOKING_TOPICS` maps those to the option labels
  of the event's "¿Sobre qué querés hablar?" question, whose values cal.com
  stores in Spanish; change them together with the event (the booking fields
  `empresa`, `tema` and `notes` are the event's slugs too). While the link is
  empty the page shows the pending notice. The WhatsApp link, under the
  times, renders only when `WHATSAPP_URL` (a business number) is set. There is
  no contact form and nothing is stored.
- `/brand` is the brand guidelines page, linked from the footer and not the
  header: the home hero with its own copy and the kit download, then logo
  tiles with a light/dark background switch that also picks the file,
  misuse, color (site tokens and, apart, the logo's own inks `#8B7BC7`,
  `#303030`, `#EDEDED`), type, halftone, photography, voice and usage. Copy
  is `brand` in the content modules; files are `src/content/brand-assets.ts`.
  The kit `public/brand/ailabs-brand-kit.zip` holds only Ai Labs artwork and
  is rebuilt with `pnpm brand:kit` whenever a logo file changes. No clear
  space, minimum size or brand contact until the owner sets them.
- `/terms` and `/privacy` still describe the retired member profiles and
  must be rewritten; the footer hides them while `legal.status` is a draft.
- Retired routes 301 in `src/lib/search-aliases.ts`: `/aperture*`, `/me`, `/u/*`, `/campus-leader` and the old event microsites
  go to `/events`; `/redeem`, `/sign-in`, `/sign-up` go to `/`; `/recap`
  goes to `/wrapped`. Do not rebuild them.
- `/wrapped` (`/en/wrapped`) is the community's year in Wrapped-style
  stories and the only authenticated page, hidden behind the
  `VITE_RECAP_ENABLED` build flag (`src/lib/recap-flag.ts`): unless it is
  "true" both routes 404. The first recap, `/recap`, is retired and 301s
  here. Clerk signs the member in with Google, GitHub or a code by email,
  and the account's email has to be the one they used on Luma;
  `src/server/recap.ts` looks it up in the `recap_*` tables in Neon
  (`DATABASE_URL`) and returns only that person's figures. The routes
  render chromeless inside `SiteLayout`, stay `noindex`, and are 9:16 (full
  screen on phones, a centred frame on desktop).
  - The stories live in `src/components/wrapped`. `getMyWrapped` reads one
    person's 2026 in one read-only transaction and `buildWrapped`
    (`data.ts`) shapes it; `wrapped-page.tsx` puts `ClerkProvider` around
    the intro, the gates and the player. The intro (`gate.tsx`) always
    comes first: three example stories of a made-up member fanned out, the
    year as the title, then Google, GitHub and the email code when signed
    out, or one "Continuar" when signed in. Google and GitHub return to
    `?sso`, which finishes the sign-in. The stories are cover, events,
    people (event cards that flip to the new faces), someone (how many of
    your events the person who shared the most of them was at, computed in
    SQL and never named), credits (a receipt), busiest month, weekday,
    streak and summary; after the cover each one shows only when that year
    has enough for it (`STORIES` in `stories.tsx`). Nothing turns on its
    own: a tap, a click, a swipe or the arrow keys move between them; the
    tap zones never take focus, so the arrow keys leave no outline. The
    summary is an identity line (`identityOf`), the year as dots and a
    short ledger. Every story but credits downloads as a 1080 by 1920 PNG
    of its own still (`story-stills.ts`), so the money stays out of every
    image; the button downloads, with no share sheet, and phones save to
    their files. Beside it, on every story, X and LinkedIn open their
    share pages with `https://www.ailabs.sv/wrapped` (no locale) and a
    third button copies that link. The images render one by
    one as soon as the year arrives, behind the intro (`images.ts`), so a
    download is a tap. A beat plays under the stories
    (`public/wrapped/beat.mp3`, `beat.ts`): sixteen bars of jazzy
    house at 126 BPM, half house and half jazz, with a tenor sax riffing
    across the whole loop, made with ElevenLabs Music, cut on the bar,
    crossed in a rest where its two passages sound most alike, with half
    a second of wrap-around on each side and looped by Web Audio, so it never
    seams. The "Continuar" tap unlocks it (browsers allow sound only after
    a tap); it stops while the tab is away, the button at the top right
    mutes it, and a link that skips the intro stays silent until that
    button is tapped. If the loop is ever replaced, `LOOP_END` in `beat.ts`
    changes with it. The look is its own:
    night, crossing waves at the top and the foot, Unbounded (imported
    only here) over the site's Plus Jakarta Sans, short playful lines with
    at most two emoji, and the big numbers and every shape printed as
    halftone on the hero's 8px grid (`print.tsx`, painters in `shapes.ts`);
    ledger and receipt rows are type. `still.ts` sets a still and renders
    the PNG; the intro's examples (`preview.ts`) are three of the same
    stills. In `vite dev`,
    `?demo=fixture`, `?demo=uno` or `?demo=db` plays a made-up member, a
    one-event member or the preview member after the intro, `?demo=fuera`
    shows the intro signed out, and `?ver=<id>` opens one story without
    the intro.
  - Credits are the owner's per-person figures for 2026, read
    from each event's name (`creditsOf`): Cursor and Devin US$20 an event,
    Codex and OpenAI US$50 each and counted as one tool (Astra Commons gave
    both), ElevenLabs 22, Grok 20, Notion 60, v0 10 for Prompt to
    Production and 30 for Zero to Agent, and the Buildathon US$550 in place
    of anything else that day, shown as its own "Kit Buildathon" because it
    mixed several tools. Claude, Clerk and GitHub gave none. An event
    whose name says nothing falls back to the pools recorded there; a
    registration without a check-in counts the codes it claimed. The screen
    calls the figure approximate.

  Other people are only ever counted, never named. The repo is public, so
  community emails never enter git or the bundle. Guest lists come from two
  Luma accounts: the browser scrape (`.recap/luma.json`) and a CSV export
  converted by `scripts/luma-csv.mts` (`.recap/luma-walter.json`). Re-run
  them and the Neon dump (`scripts/dump-neon.mts`), then `pnpm recap:build`
  writes the gitignored `.recap/recap.json` and `pnpm recap:load` replaces
  the `recap_*` tables with it. In-person events with only a count
  (`COUNT_ONLY_EVENTS`) add to community totals, never to a person's
  recap; virtual ambassador AMAs stay out. Without
  `VITE_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` the middleware stays off
  and `/wrapped` shows a neutral notice (in `vite dev` it plays the most
  active member's figures); the rest of the site never needs
  env vars.
- Measurement is Google Analytics 4 (`src/lib/analytics.ts`), on since
  2026-12-28 with the owner's `GA_MEASUREMENT_ID`; the owner decided not to
  wait for the cookie notice and the rewritten `/privacy`, which come later.
  Do not add the GTM container too: it carries the same ID. `ad_user_data`
  stays denied, because the stream has automatic capture of emails and phones
  turned on. It runs only on `www.ailabs.sv`, after the page has loaded, with
  analytics denied where consent comes first (the site has no banner). The one
  event of our own is `diagnostico_agendado`, with the topic picked and nothing
  the visitor typed.
- The site persists nothing else and takes no payments. Neon is read
  only by `/wrapped`, which writes nothing. Keep it that
  way unless the owner decides otherwise.

## Stack

- React 19 and strict TypeScript, TanStack Start and TanStack Router on
  Vite, Tailwind CSS v4 with shadcn/Base UI primitives, Vitest and Testing
  Library, pnpm. The build needs no environment variables; `/wrapped` needs
  `VITE_RECAP_ENABLED=true`, the two Clerk keys and `DATABASE_URL`.

Performance invariants for public pages (guarded by
`src/lib/performance-guards.test.ts`):

- The root `beforeLoad` resolves the locale from the pathname with
  `createIsomorphicFn`, so client navigation never waits on a server
  function. Clerk and the Neon driver stay scoped to `/wrapped`:
  `ClerkProvider` wraps only its routes, never `__root__`, so
  public pages ship no auth client.
- WebGL only in the home's cover (`cover-liquid.ts`, some 140 KB of Three.js
  loaded on demand, never imported statically). Live halftone is 2D canvas
  (`HalftoneCanvas`, `HalftoneLens`, `HalftoneFigure`, `PrintCell`) that only
  draws on screen, while ink or the hero's story moves; marks and icons are
  inline SVG dots; photos are plain lazy `<img>`s. Only the Plus Jakarta Sans
  Latin font is preloaded. The cover's art is one pair of videos per visit, at
  most 3.5 MB on a desktop and 1.9 MB on a phone, and none under reduced
  motion or data saving.
- New ambassador marks go in `assets/logos` as single-colour SVGs and
  `pnpm halftone:logos` regenerates `src/lib/logo-dots.ts`; Cursor and
  Cognition are still missing there. New photos are resized to 1920px on
  the long edge (WebP, quality 80) and added to `src/content/event-photos.ts`.

## Repository map

- `src/routes` — file-based routes, metadata and JSON-LD per page
- `src/components/chrome` — header, footer, logo, theme, 404
- `src/components/home` — cover, hero, ambassadors, offers, method, FAQ, booking
  tile, and `print-cell.tsx` (the pure-halftone cell)
- `src/components/marketing/service-page.tsx` — the one service template
- `src/components/events`, `src/components/campaign` — events index, the
  event pages and the booker of `/agendar`
- `src/components/halftone` — `HalftoneCanvas`, `HalftoneLens`,
  `HalftoneFigure`, `HalftoneIcon`, `HalftoneLogo` and the GSAP `Reveal`
- `src/components/ui` — shared shadcn/Base UI primitives; reuse before adding
- `src/components/wrapped` — the `/wrapped` stories, the halftone press,
  the player, the sign-in gate and the share image
- `src/server` — server functions; `recap.ts` reads the `recap_*` tables
- `src/content` — localized content, the contract, event photo lists and
  `booking.ts`
- `src/lib` — SEO helpers, search aliases, service page ids, logo dots
- `src/styles.css` — Tailwind theme, semantic tokens, dark theme, utilities
- `public/brand`, `public/carousel`, `public/events/community`,
  `assets/logos` — approved visual assets
- `src/assets/cover` — the videos, stills and grain of the home's cover
- `docs` — the narrative map, the copy decks and the formats research

## UI implementation rules

- Halftone is the accent: the live mark in the heroes, the pure-halftone
  cells of the bento, the date on the poster of `/agendar`, the figures and
  pictures of the event pages and the number on the 404 (all on
  `posterClassName`; the talk posters add three more fields), the lens
  over the few real photos, the icons and the ambassador marks. Photos stay
  real photographs; never pre-print a whole photo as dots. The hero mark and the
  home's cover are the only places with their own motion; the mark has no
  resting dot grid.
- Shape rule: surfaces (cards, cells, photos, the booking tile) are rounded
  (`rounded-2xl`/`rounded-3xl`), inputs and menus small radii, buttons full
  pills. One button (`.btn`) and one text action (`.text-action`). Display
  type is Plus Jakarta Sans 600, tight; body and UI type is DM Sans, both local
  through Fontsource.
- Tokens live in `src/styles.css`: themed `paper`, `surface`, `ink`,
  `purple-ink`, `lilac`; fixed `purple` (#614afc), `on-purple`, `print`,
  `snow`, `night`. Purple is an accent, not a band behind every section.
  Use semantic classes and existing variables; no parallel palette.
- Preserve light, dark and system theme behavior.
- Use Hugeicons for interface icons; never emoji as icons.
- Every hero (the home hero and its reuses, the service openings,
  `/agendar`) is at least one screen tall under the sticky header: the
  `.hero-screen` utility, `calc(100svh - var(--site-header-height))`, with
  its content centred. Never cap it, or the footer shows up under the fold.
  The home's cover is `100svh`: there the header takes no room.
- Keep responsive behavior deliberate: below `lg` the home hero stacks copy
  over the mark; from `lg` it is a split. The cover follows the size of its own
  panel (container queries). Mobile text and zoom grow naturally.
- Keep effects restrained: transform and opacity for motion, nothing that
  competes with the copy.

## Accessibility

- Preserve semantic landmarks, heading order, labels, alt text and the
  skip-to-content path.
- Every interactive control works by keyboard with a visible focus state.
- Do not rely on color alone; check contrast in both themes.
- Every nonessential motion path honors `prefers-reduced-motion`.
- Server-rendered content is never hidden by default; reveals fail open.

## Motion direction

- Motion is editorial and driven by the visitor: the word-by-word hero
  entrance, pointer ink that trails and
  melts back, the photo lens on a spring, sections that rise in once
  (`Reveal`), icons and marks that ripple under the pointer. Only two things
  move on their own. The home's cover: its liquid pours in once, with the
  words, and keeps flowing. The hero mark: its scattered dots settle into order
  once, with the headline, a light gives them volume, then a signal crosses its
  nodes every few seconds. Off screen both pause; under reduced motion both
  stay still.
- GSAP and `@gsap/react` own coordinated entrances; CSS owns small state
  changes; halftone canvases run their own frame loops. Register
  ScrollTrigger inside hooks, not at import. Never let two engines drive the
  same transform. Clean up listeners, observers, timers and contexts.
- Project skills live in `.agents/skills`; the approved brand, copy and this
  stack take precedence over generic skill defaults.

## Engineering workflow

1. Inspect `git status` before editing and preserve unrelated work.
2. Read the content module, the deck and the component before changing
   copy, layout or tokens. Keep both languages and the decks in sync.
3. Prefer small changes to existing components over parallel abstractions.
4. Run checks proportional to the change and report anything not run.

```bash
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm copy:check
pnpm check
pnpm build
```

`pnpm lint` carries upstream warnings in `src/components/ui/*` that predate
this brief; do not let new files add to them.

## Open items for the owner

- If a business WhatsApp number exists, set `WHATSAPP_URL` in
  `src/content/booking.ts`.
- Add the Cursor and Cognition marks to `assets/logos` and run
  `pnpm halftone:logos`, then list them in `home.ambassadors.logos`.
- Rewrite `/terms` and `/privacy` for a site that stores nothing, and add the
  cookie notice for Google Analytics.
- Send photos of the Supabase Builder Day, the only event page without them,
  and one of the DevDay Exchange audience.
- The rest of the podium of the Cursor Hackathon and of the Buildathon
  (TrapicheLab won it): the owner does not remember them. If the names turn up
  they go in a `ledger` like Supabase's.
- Provide one real before-and-after for the automation page
  (`servicePages.automation.example`) and any photos worth adding.
- Turn on Google and GitHub as social connections in the Clerk dashboard
  (production needs the owner's own OAuth credentials) for the `/wrapped`
  intro.
