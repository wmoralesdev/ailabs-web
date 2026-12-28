# Ai Labs: English copy

Draft from Nov 1, 2026, written from `docs/narrativa-y-mapa.md`. It is the
English counterpart of the text that goes into `src/content/es.ts` and
`service-pages-es.ts` when the technical pruning lands. Walter's answers from
Nov 1, 2026 are already applied; what follows in brackets is the only thing
pending. Budgets: H1 55, lead 160, section title 40,
card line 120, answer 220, five questions per page.

## Chrome

**Header**

- Servicios (desplegable): "Automation and software", "AI diagnostic",
  "Training for teams"
- "Events"
- Botón: "Book a diagnostic" → `/agendar`

**Footer**

- Línea de marca: "Automation, custom software and AI training for companies
  in El Salvador."
- Columna Servicios: "Automation and software", "AI diagnostic",
  "Training for teams", "How we work"
- Columna Ai Labs: "Workshops and events", "Book a diagnostic",
  "Brand guidelines" → `/brand`, "Message us on WhatsApp" `[optional: only if there is a business number]`
- Legal: "Terms", "Privacy"
- Ubicación: "Made in San Salvador, El Salvador"
- Redes: LinkedIn, Instagram, TikTok, X (unchanged)

**404**

- Título: "That page doesn't exist"
- Cuerpo: "Go back to the home page or book a diagnostic."
- Botones: "Go to home", "Book a diagnostic"

## Home `/`

- Meta title: "Ai Labs · Automation, software and AI for companies"
- Meta description: "We are an AI company in El Salvador. We automate processes, build custom software and train teams. Book a 30-minute diagnostic."

### Hero

- Eyebrow: "Ai Labs · San Salvador"
- H1: "Less manual work in your company. More control."
- H1 alternativa: "Automate your operations with AI and custom software."
- Lead: "We design and implement automations and custom software for companies in El Salvador, and prepare your team to run them without depending on us."
- CTA primario: "Book a 30-minute diagnostic" → `/agendar`
- CTA secundario: "See how we work" → `#metodo`

### Programas de comunidad

A strip right under the hero, with the halftone marks that already exist. It is
the site's main proof, which is why it goes first. Claude is not one of those
programs: it goes separately, as a tool we work with.

- Label: "We are members of the community programs of"
- Marcas: SpaceXAI, OpenAI, Codex, Cognition, Cursor, Mistral, ElevenLabs, Notion. Cursor and Cognition need a new mark in `assets/logos` and `pnpm halftone:logos`.
- Separador: "and we work with" + Claude mark
- Cuerpo: "Being members gives us a direct line to their teams, training from them, early access to what's next, and better judgment to guide those who use them."
- Cifra, única: "Over 60" / "AI events since 2025"

### Ofertas

- Label: "What we do"
- Título: "Three ways to work with us"
- Intro: "All of them start with a 30-minute diagnostic."
- Tarjeta 1, título: "Automation and custom software"
- Tarjeta 1, línea: "We connect your tools, automate the repetitive work and build what's missing."
- Tarjeta 1, ejemplos: "Reports, sales follow-up, quotes, invoicing, inventory."
- Tarjeta 1, link: "See automation" → `/automatizacion-ia-el-salvador`
- Tarjeta 2, título: "AI diagnostic"
- Tarjeta 2, línea: "In one session we review your process and pick where to start."
- Tarjeta 2, link: "See the diagnostic" → `/consultoria-de-ia-el-salvador`
- Tarjeta 3, título: "Training for teams"
- Tarjeta 3, línea: "From a four-hour Learning Day to a multi-day bootcamp, built on the team's real work."
- Tarjeta 3, link: "See training" → `/capacitacion-ia-el-salvador`

### Cómo trabajamos `#metodo`

- Label: "How we work"
- Título: "The process before the tool"
- Cuerpo: "We start by understanding how the work gets done today. Then we agree on the scope and the quote with you before touching anything."
- Paso 1, título: "Understand"
- Paso 1, cuerpo: "We review how the work gets done today, who is involved and where it gets stuck."
- Paso 2, título: "Prioritize"
- Paso 2, cuerpo: "We pick one improvement worth making and agree on the scope."
- Paso 3, título: "Implement"
- Paso 3, cuerpo: "We build, integrate and leave the team running it, with documentation."

### Preguntas

- Título: "What people usually ask us"
- P1: "How much does it cost?"
- R1: "The 30-minute diagnostic is free. After that we give you the scope and the quote before starting."
- P2: "Does my team need to know how to code?"
- R2: "No. We work with sales, operations and administrative teams. What we build is run from the tools they already use."
- P3: "What happens to our data?"
- R3: "Your data stays in your own accounts and tools. Before starting, we agree in writing on what information we touch and what we don't."
- P4: "How long does it take?"
- R4: "The diagnostic, 30 minutes. The rest depends on the process and the integrations. We give you an estimate in the diagnostic."
- P5: "What happens when you're done?"
- R5: "Your team keeps running it, with documentation and access to everything we did. If you want, we agree on support tailored to the tool."

### Agenda

- Título: "Book a 30-minute diagnostic"
- Cuerpo: "Tell us which process takes up your time. You leave the session with a concrete recommendation, whether you hire us or not."
- CTA primario: "Pick a date and time" → `/agendar`
- CTA secundario: "Message us on WhatsApp" `[optional: only if there is a business number]`

## Automatización `/automatizacion-ia-el-salvador`

- Meta title: "AI automation for companies in El Salvador | Ai Labs"
- Meta description: "AI process automation and custom software for companies in El Salvador, for the work that lives today in WhatsApp, Excel and email."
- Eyebrow: "Automation and custom software"
- H1: "AI process automation and custom software"
- Lead: "We connect your tools, automate the repetitive work and build the software you're missing. With human review and documentation."
- CTA: "Book a 30-minute diagnostic"

### Para quién es

- Título: "Who it's for"
- Línea: "Teams that copy information between systems by hand."
- Línea: "Operations that need speed without losing control over decisions."
- Línea: "Companies that want a system of their own instead of another subscription."

### Para quién no es

- Título: "Who it's not for"
- Línea: "If you want to replace the team instead of improving how it works."
- Línea: "If the process isn't clear yet. In that case, start with the diagnostic."

### Qué incluye

- Título: "What's included"
- Ítem 1, título: "Fit with the process"
- Ítem 1, cuerpo: "The workflow respects the tools, data and responsibilities that already exist."
- Ítem 2, título: "Integrations"
- Ítem 2, cuerpo: "We connect the tools the team already uses so information doesn't get copied by hand."
- Ítem 3, título: "Human review"
- Ítem 3, cuerpo: "We define where AI assists, what gets automated and which decisions stay in the team's hands."
- Ítem 4, título: "Delivery and handoff"
- Ítem 4, cuerpo: "We deliver the workflow, the integrations and the documentation so the team can run it."

### Cómo lo hacemos

- Título: "How we do it"
- Paso 1, título: "Understand the process"
- Paso 1, cuerpo: "We map inputs, decisions, friction and the expected outcome."
- Paso 2, título: "Design the intervention"
- Paso 2, cuerpo: "We define what to assist, what to automate and what to keep human."
- Paso 3, título: "Implement and hand off"
- Paso 3, cuerpo: "We integrate, document and leave the team ready to operate."

### Ejemplo

- Título: "One process, before and after"
- Cuerpo: `[real case pending]`

### Preguntas

- Título: "Questions about automation"
- P1: "What is AI process automation?"
- R1: "It's designing workflows that connect tools, data and people, such as reports, quotes or sales follow-up, and defining what AI does and what the team decides."
- P2: "Automation or custom software?"
- R2: "If your tools already have what you need and just have to be connected, that's automation. If a piece is missing that no tool gives you, we build it."
- P3: "Does AI replace the team?"
- R3: "No. We design every workflow with human review where it's needed. AI assists or automates steps, and the important decisions stay in the team's hands."
- P4: "Which tools does it integrate with?"
- R4: "We start from the tools the team already uses, and we define the integrations after we understand the process."
- P5: "How much does it cost to automate a process?"
- R5: "It depends on the process and the integrations. After the diagnostic we give you the scope and the quote before starting."

### Agenda

- Título: "Which process do you want to improve?"
- Cuerpo: "Tell us how it works today and where it gets stuck. We review it with you in 30 minutes."
- CTA: "Book a diagnostic"

## Consultoría `/consultoria-de-ia-el-salvador`

- Meta title: "AI consulting in El Salvador | Ai Labs"
- Meta description: "AI consulting in El Salvador for companies: a free 30-minute diagnostic and a review of your process with your team to choose one improvement."
- Eyebrow: "AI diagnostic"
- H1: "AI consulting in El Salvador"
- Lead: "A 30-minute diagnostic and then a review of your process with your team, to pick one improvement worth making."
- CTA: "Book a 30-minute diagnostic"

### Para quién es

- Título: "Who it's for"
- Línea: "Owners and managers who want to use AI and don't know where to start."
- Línea: "Teams with a process that hurts and several ideas for how to fix it."
- Línea: "Companies that already tried AI tools and nothing changed."

### Para quién no es

- Título: "Who it's not for"
- Línea: "If you already know exactly what to build, go straight to automation."
- Línea: "If you want a general talk about AI, check out our workshops."

### Qué incluye

- Título: "What's included"
- Ítem 1, título: "30-minute diagnostic"
- Ítem 1, cuerpo: "A free video call, or a visit if you're nearby, to understand your operation and decide if it makes sense to continue."
- Ítem 2, título: "Process review"
- Ítem 2, cuerpo: "A session with the team that does the work: we map steps, tools and where it gets stuck."
- Ítem 3, título: "Prioritization"
- Ítem 3, cuerpo: "We pick one improvement worth making, define the scope and give you the quote before starting."
- Ítem 4, título: "Plan"
- Ítem 4, cuerpo: "A short document with the process, the chosen improvement and the steps to implement it or train the team."

### Cómo lo hacemos

- Título: "How we do it"
- Paso 1, título: "Understand"
- Paso 1, cuerpo: "We review how the work gets done today, who is involved and where it gets stuck."
- Paso 2, título: "Prioritize"
- Paso 2, cuerpo: "We pick one improvement worth making and agree on the scope."
- Paso 3, título: "Implement"
- Paso 3, cuerpo: "We build the workflow or prepare the team, with the documentation it needs."

### Preguntas

- Título: "Questions about consulting"
- P1: "What does an AI consultant do?"
- R1: "An artificial intelligence consultant reviews how your company works, finds where AI helps and decides where to start. Then they implement the improvement or train the team."
- P2: "How much does AI consulting cost?"
- R2: "The 30-minute diagnostic is free. The review and the plan depend on the size of the process, and we quote them before starting."
- P3: "Do I need to know what I want?"
- R3: "No. That's what the diagnostic is for. It's enough to know which part of the work costs you the most time or gives you the most trouble."
- P4: "What do I get at the end?"
- R4: "A short document with the mapped process, the chosen improvement, the scope and the quote. It's yours, whether you implement it with us or not."
- P5: "Do you only work in San Salvador?"
- R5: "No. We work with companies across El Salvador and outside the country too. The diagnostic is a video call, and the reviews can be in person if you're nearby."

### Agenda

- Título: "Start with the diagnostic"
- Cuerpo: "Thirty minutes, at no cost. You leave with a concrete recommendation, whether you hire us or not."
- CTA: "Pick a date and time"

## Capacitación `/capacitacion-ia-el-salvador`

- Meta title: "AI training for companies in El Salvador | Ai Labs"
- Meta description: "AI training and courses for companies in El Salvador: Learning Day, Build Day and bootcamp so your teams use AI on their own work."
- Eyebrow: "Training for teams"
- H1: "AI training for teams"
- Lead: "Learning Day, Build Day and bootcamp so that managers and sales teams use AI with good judgment, on their own work."
- CTA: "Book a call"

### Formatos

The plan for each format, with audience, duration and launch order, is in
`docs/narrativa-y-mapa.md`, section 5.

- Título: "Formats"
- Formato 1, título: "Learning Day"
- Formato 1, cuerpo: "Four hours with your team, on their real tasks. They leave with templates they use the next day."
- Formato 2, título: "Build Day"
- Formato 2, cuerpo: "A day in an open cohort with other companies: you bring a process and leave with a prototype and a business case."
- Formato 3, título: "Bootcamp"
- Formato 3, cuerpo: "Two or more days with your team: the prototype ends up working, integrated and documented, and the team ready to run it."
- Formato 4, título: "Public workshops"
- Formato 4, cuerpo: "Open sessions in San Salvador for any professional. They are the easiest way to get to know us."
- Formato 4, link: "See upcoming workshops" → `/events`

### Para quién es

- Título: "Who it's for"
- Línea: "Managers and sales teams who want to use AI in their work with good judgment."
- Línea: "Operations and administrative teams that need a common foundation."
- Línea: "Leadership teams that want to decide with information before investing in AI."

### Para quién no es

- Título: "Who it's not for"
- Línea: "If you are looking for programming or AI research training."
- Línea: "If you're looking for a certificate without practicing on your own work."

### Cómo se arma

- Título: "How we put it together"
- Paso 1, título: "Understand"
- Paso 1, cuerpo: "We review what the team does, with which tools and where it loses time."
- Paso 2, título: "Practice"
- Paso 2, cuerpo: "We work on the team's real cases, with exercises they can repeat the next day."
- Paso 3, título: "Operate"
- Paso 3, cuerpo: "We leave review criteria and documentation so the improvement lasts."

### Preguntas

- Título: "Questions about training"
- P1: "What is practical AI training?"
- R1: "It teaches how to use artificial intelligence in the real tasks of each person or team, with the judgment to know when to use it, how to review the result and how to run it."
- P2: "Do I need to know how to code?"
- R2: "No. We design the training for business roles and use plain language. We focus on applying AI to real tasks with good judgment."
- P3: "Does it work if my team isn't technical?"
- R3: "Yes. Most of the teams we work with are in sales, operations and administration. They practice with their own tasks."
- P4: "How much does it cost?"
- R4: "Public workshops show their price on each event. Training for teams depends on the format, and we quote it after a call."
- P5: "Do you run open AI courses, without a company?"
- R5: "Yes. Public workshops are for any professional. The upcoming ones are listed under Events, and we announce them on WhatsApp."

### Agenda

- Título: "Want to prepare your team?"
- Cuerpo: "Tell us what your team does and what it wants to improve. We go over it in a 30-minute call."
- CTA: "Book a call"

## Eventos `/events`

- Meta title: "AI workshops and events in San Salvador | Ai Labs"
- Meta description: "Workshops and events to learn AI in El Salvador, organized by Ai Labs since 2025. We publish upcoming ones on Luma and announce them on WhatsApp."
- Label: "Events"
- H1: "AI workshops and events in San Salvador"
- Intro: "Workshops, coffee chats and meetups to learn AI, since 2025. Dates go up on Luma, but you hear about them first on WhatsApp."
- Pista 1, título: "For teams and leaders"
- Pista 1, cuerpo: "Executive breakfasts, masterclasses and demo days where you see automations working."
- Pista 2, título: "For builders"
- Pista 2, cuerpo: "Labs, meetups and hackathons with the tools we use every day."
- Próximos: "Upcoming"
- Anteriores: "Past"
- Vacío: "No date yet for the next one. When we have it, it goes to the WhatsApp group first."
- Luma: "View on Luma"
- Comunidad, título: "WhatsApp community"
- Comunidad, cuerpo: "We announce every workshop there before social media, and joining is free."
- Comunidad, CTA: "Join on WhatsApp"
- Comunidad, nota: "WhatsApp opens and may ask for approval."
- Puente, título: "Want a workshop like this with your team?"
- Puente, CTA: "Book a 30-minute diagnostic"
- Fotos, crédito: "Photos from our events in San Salvador."

### Páginas de eventos `/events/<evento>`

Fuentes: los anuncios en Luma y, en Grok Bot for Business, sus seis charlas; las cifras, el reporte del 24 dic 2026, menos la asistencia del Hackathon, que la dio Walter; los resultados de Supabase, su sitio. Walter aprobó publicarlas el 24 dic 2026.

- Lista en `/events`, título: "How the biggest ones went"
- Datos: "When / Where / Who for / With"
- Luma: "See the listing on Luma"
- Cierre, título: "Want this with your team?"
- Cierre, cuerpo: "We run workshops at your company on your team's real work. It starts with a free 30-minute diagnostic."
- Cierre, CTA: "Book a diagnostic"
- Otros eventos: "Other events / All events"

#### DevDay Exchange `/en/events/devday-exchange-san-salvador`

- Meta title: "DevDay Exchange San Salvador 2026 | Ai Labs"
- Meta description: "307 people met at El Salvador's National Library to catch up on DevDay in Spanish, build with Codex and see projects made in the country."
- En la lista: "DevDay Exchange. October 2026, National Library"
- H1: "DevDay Exchange at the National Library"
- Lead: "An afternoon to catch up, in Spanish, on what OpenAI launched at DevDay and to see what people in El Salvador are building with Codex."
- Cuándo: "Saturday, October 24, 2026, 3:00 to 7:00 p.m."
- Dónde: "National Library of El Salvador (BINAES), San Salvador"
- Para quién: "Developers, founders, students and product people"
- Cifra: "October: 307 people, out of 430 registered"
- Historia, título: "How the afternoon went"
- Historia 1, título: "What's new, in Spanish"
- Historia 1, cuerpo: "We summed up the DevDay launches for people who already build with AI and people starting out."
- Historia 2, título: "From idea to code"
- Historia 2, cuerpo: "We did a light build with Codex, from an idea to something working in minutes."
- Historia 3, título: "Demos and a terrace"
- Historia 3, cuerpo: "Salvadoran builders showed their projects and we closed with two hours on the terrace."
- Respuestas, título: "What they wanted to take home"
- Respuestas, nota: "What the 430 registered people picked. Each one could choose several options."
- Respuestas: "Ideas to use AI at work 58% / Meeting people in the community 57% / What's new from DevDay 50% / A job or opportunities 36% / A team or a cofounder 14% / Hiring talent 3%"

#### Cursor Buildathon `/en/events/cursor-buildathon-san-salvador`

- Meta title: "Cursor Buildathon San Salvador, 24 hours | Ai Labs"
- Meta description: "763 people applied and 208 got in: 24 hours in San Salvador to build an AI project from scratch, share the process and close with a demo."
- En la lista: "Cursor Buildathon. July 2026, Francisco Gavidia University"
- H1: "Cursor Buildathon: 24 hours from scratch"
- Lead: "763 people applied and 208 got in. From Saturday to Sunday, each team started from scratch, shared its process and closed with a demo."
- Cuándo: "Saturday, July 4 to Sunday, July 5, 2026"
- Dónde: "EBLE, Francisco Gavidia University, San Salvador"
- Para quién: "Anyone with an idea, experienced or starting out"
- Con: "Cursor, Codex, Cognition, n8n, ElevenLabs and over twenty more"
- Cifra: "July: 24 hours, 208 people, out of 763 who applied"
- Historia, título: "How the 24 hours went"
- Historia 1, título: "Everything started there"
- Historia 1, cuerpo: "You could bring an idea; the code, the implementation and the demo were made at the event."
- Historia 2, título: "Mentors from the region"
- Historia 2, cuerpo: "Mentors from several Latin American countries helped online with blockers, product and demos."
- Historia 3, título: "TrapicheLab won"
- Historia 3, cuerpo: "Judges weighed the demo and the process, which each team shared while it was building."
- Respuestas, título: "How much AI they had used"
- Respuestas, nota: "Answers from 207 of the 208 participants."
- Respuestas: "A lot, with experience 64% / A little, now and then 35% / Never 1%"

#### Supabase Builder Day `/en/events/supabase-builder-day-san-salvador`

- Meta title: "Supabase Builder Day San Salvador | Ai Labs"
- Meta description: "San Salvador was one of the 14 cities of Supabase Builder Day: 62 projects built in 90 minutes and three finalists who went on to the global final."
- En la lista: "Supabase Builder Day. December 2026, Círculo Militar"
- H1: "Supabase Builder Day: 62 projects in 90 minutes"
- Lead: "San Salvador was one of the challenge's 14 cities. Each person built alone, with their own idea and AI tools, until the clock stopped."
- Cuándo: "Thursday, December 10, 2026, from 4:00 p.m."
- Dónde: "Círculo Militar, San Salvador"
- Para quién: "Any level, each person with a project of their own"
- Con: "Supabase and the Codex community"
- Cifra: "December: 62 projects, built in 90 minutes"
- Historia, título: "How the challenge went"
- Historia 1, título: "No set theme"
- Historia 1, cuerpo: "An app, a tool or a game: each person chose what to make before the clock started running."
- Historia 2, título: "The room voted"
- Historia 2, cuerpo: "Votes stayed hidden for the first hour, then the ranking showed live until the end."
- Historia 3, título: "Three to the final"
- Historia 3, cuerpo: "The top three went on to the global final, against those from 13 other cities."
- Podio, título: "The three finalists"
- Podio, nota: "There were 463 votes. The full results are published on Supabase's site."
- Lugar 1: "Clicker / Offer a seat on the route you already drive / 1st place"
- Lugar 2: "Pasaporte SV / Digital stamps for touring El Salvador / 2nd place"
- Lugar 3: "Unstable Diffusion / 3rd place"

#### Cursor Hackathon `/en/events/cursor-hackathon-san-salvador`

- Meta title: "Cursor Hackathon San Salvador 2026 | Ai Labs"
- Meta description: "136 people spent a day at UCA building with AI in teams of two to four, with mentors, demos and judges, alongside Vudy and The AI Collective."
- En la lista: "Cursor Hackathon. January 2026, UCA"
- H1: "Cursor Hackathon: from idea to demo in a day"
- Lead: "Teams of two to four people met at UCA in the morning to build with AI, whether or not they knew how to code."
- Cuándo: "Saturday, January 31, 2026, from 9:00 a.m."
- Dónde: "Central American University (UCA), Antiguo Cuscatlán"
- Para quién: "Programmers, designers, students and entrepreneurs"
- Con: "Vudy, The AI Collective, Startup Grind, ampd, PAQ Wallet and UCA"
- Cifra: "January: 136 people, out of 163 registered"
- Historia, título: "How the day went"
- Historia 1, título: "Mixed teams"
- Historia 1, cuerpo: "Programmers, designers, marketing people and entrepreneurs formed teams on the spot."
- Historia 2, título: "Mentors close by"
- Historia 2, cuerpo: "People from Vudy, The AI Collective and the Cursor community helped unblock the projects."
- Historia 3, título: "Demos and judges"
- Historia 3, cuerpo: "Each team presented at the end. Judges scored innovation, presentation and use of Cursor."
- Respuestas, título: "What they did for a living"
- Respuestas, nota: "What the 163 registered people answered when they signed up."
- Respuestas: "Programming 55% / Studying 21% / Running a venture 10% / Another area 9% / Design 3% / Marketing 2%"

#### Grok Bot Meetup `/en/events/grok-bot-meetup-san-salvador`

- Meta title: "Grok Bot Meetup San Salvador 2026 | Ai Labs"
- Meta description: "132 people came to the National Library to see how to use Grok Bot on whole processes: practical talks, instructions, context and use cases."
- En la lista: "Grok Bot Meetup. September 2026, National Library"
- H1: "Grok Bot Meetup at the National Library"
- Lead: "An afternoon of practical talks on going from one-off AI tasks to whole processes, with technical and business people in one room."
- Cuándo: "Saturday, September 19, 2026, 3:00 to 7:00 p.m."
- Dónde: "National Library of El Salvador (BINAES), San Salvador"
- Para quién: "People in tech, product, sales, operations and business"
- Cifra: "September: 132 people, out of 201 registered"
- Historia, título: "How the afternoon went"
- Historia 1, título: "Practical talks"
- Historia 1, cuerpo: "We showed use cases for Grok Bot and how to give it better instructions and more context."
- Historia 2, título: "Whole processes"
- Historia 2, cuerpo: "We saw flows that take a process and carry it from start to finish across several tools."
- Historia 3, título: "Tech and business"
- Historia 3, cuerpo: "People who build talked with people who know the problem from sales, design or operations."
- Respuestas, título: "How much they had used it"
- Respuestas, nota: "What the 201 registered people said about their experience with Grok Bot."
- Respuestas: "Had not used it yet 66% / Once or twice 24% / Now and then 5% / Often 4%"

#### Grok Bot for Business `/en/events/grok-bot-para-negocios`

- Meta title: "Grok Bot for Business: AI talks in San Salvador | Ai Labs"
- Meta description: "103 people at an afternoon of AI for business in San Salvador: six talks, opened by El Salvador's Minister of Economy, María Luisa Hayem."
- En la lista: "Grok Bot for Business. December 2026, TECHLAB"
- H1: "An afternoon of AI for business"
- Lead: "Six talks on how to use AI in a company, opened by El Salvador's Minister of Economy, and time to meet other business owners."
- Cuándo: "Thursday, December 17, 2026, 5:00 to 8:00 p.m."
- Dónde: "TECHLAB, Colonia Flor Blanca, San Salvador"
- Para quién: "Business owners, managers and entrepreneurs"
- Con: "SpaceXAI, MediConecto, Protolab, WUJU, SearchYou, Portal-X, Zero Day Labs, Gestock and Palma"
- Cifra: "December: 103 people, out of 147 registered"
- Historia, título: "How the afternoon went"
- Historia 1, título: "The opening"
- Historia 1, cuerpo: "María Luisa Hayem, El Salvador's Minister of Economy, opened the afternoon at TECHLAB."
- Historia 2, título: "The talks"
- Historia 2, cuerpo: "From Grok Bot and ads on Meta to computer vision for industry. The talks were in Spanish."
- Historia 3, título: "The networking"
- Historia 3, cuerpo: "There was time to talk with peers and to meet new people from the community."
- Charlas, título: "The six talks"
- Charla 1: "Grok Bot and AI for everyone / How to use Grok Bot to start a venture, run a business and learn. / Walter Morales / Ai Labs"
- Charla 2: "From data to strategy with AI in Meta Ads / What to measure in a campaign and how to read the results. / Jorge Escalante / Protolab"
- Charla 3: "Computer vision for Industry 5.0 / Cameras that understand what happens in front of them. / Jefersson Vásquez / Zero Day Labs"
- Charla 4: "What does it cost to grow without slowing your business? / The price of building from scratch and of going digital. / Miguel Pineda / Gestock"
- Charla 5: "Have a drink with your user / Growing a product by listening to the people who use it. / Christopher Bautista / Palma"
- Charla 6: "From AI to value for your company / Finding what to improve and turning it into a solution. / Gabriela Cándido / WUJU"
- Respuestas, título: "What they wanted to solve first"
- Respuestas, nota: "What 136 registered people picked. Each one could choose several options."
- Respuestas: "Launching a product or service 53% / Team tasks 38% / Customer service 33% / Orders and sales 31% / Reports and numbers 21% / Inventory 11%"
- Cierre propio, título: "Shall we sort out your business?"
- Cierre propio, cuerpo: "In a free 30-minute diagnostic we look at which part of your work is worth solving first."

#### Café Cursor `/en/events/cafe-cursor-san-salvador`

- Meta title: "Café Cursor San Salvador: five editions | Ai Labs"
- Meta description: "Café Cursor San Salvador: afternoons to bring your laptop, move your project forward and see how other people use AI. Five editions since 2025."
- En la lista: "Café Cursor. Since October 2025, San Salvador"
- H1: "Café Cursor San Salvador"
- Lead: "An afternoon to bring your laptop, move your own work forward and see how other people use AI in their projects, over a coffee."
- Cuándo: "Five afternoons, from October 2025 to August 2026"
- Dónde: "La Biblioteca Café, Coffice and MOTIVOS, San Salvador"
- Para quién: "Developers, designers, students and curious people"
- Cifra: "since 2025: 5 editions, in three places around San Salvador"
- Historia, título: "What an afternoon is like"
- Historia 1, título: "Working together"
- Historia 1, cuerpo: "Everyone works on their own project, with experienced people around to unblock it."
- Historia 2, título: "Short talks"
- Historia 2, cuerpo: "Every so often someone shows how they use Cursor or AI in their everyday work."
- Historia 3, título: "Open to everyone"
- Historia 3, cuerpo: "You don't need to know how to code. You can also just drop by for a coffee and meet people."
- Ediciones, título: "The five editions"
- Ediciones, nota: "We kept no door count in March 2026, so that one shows how many people registered."
- Edición 1: "August 22, 2026 / MOTIVOS / 81 people"
- Edición 2: "March 23, 2026 / Coffice / 97 registered"
- Edición 3: "December 13, 2025 / La Biblioteca Café / 84 people"
- Edición 4: "November 8, 2025 / La Biblioteca Café / 93 people"
- Edición 5: "October 10, 2025 / La Biblioteca Café / 76 people"

## Comunidad `/community`

The home hero with its own copy. The WhatsApp group is the primary action
(`COMMUNITY_WHATSAPP_URL`), the announcements channel sits beside it
(`COMMUNITY_CHANNEL_URL`, channel.ailabs.sv) and "Show QR" is a floating button
that opens only the code of this page, large. It is not in the header.

- Meta title: "AI community in El Salvador | Ai Labs"
- Meta description: "Learn AI in El Salvador with our community: a free WhatsApp group where we announce workshops and meetups before we post them on social media."
- Label: "Community"
- H1: "Learn AI with the Ai Labs community"
- Lead: "A WhatsApp group to talk and a channel where we announce workshops and meetups before we post them on social media. Joining is free."
- CTA: "Join the community"
- CTA 2: "Join the announcements channel" → channel.ailabs.sv
- Link: "See events" → `/events`
- QR, button: "Show QR"
- QR, accessible name (not shown): "Scan to join"
- Nota: "WhatsApp opens. The group may ask for approval."

## Agendar `/agendar`

- Meta title: "Book a 30-minute diagnostic | Ai Labs"
- Meta description: "Pick a date and time for a 30-minute diagnostic with Ai Labs. Tell us which process takes up your time and leave with a concrete recommendation."
- Label: "Booking"
- H1: "Book a 30-minute diagnostic"
- Lead: "Tell us which process takes up your time. You leave the session with a concrete recommendation, whether you hire us or not."
- Alternativa, título: "Prefer to message us?"
- Alternativa, CTA: "Message us on WhatsApp" `[optional: only if there is a business number]`
- Own booker over cal.com `walter-ailabs/diagnostico` (`BOOKING_CAL_LINK`), one event for the three offers: times come from the public cal.com API and the booking goes back to it, which sends the invitation. No iframe, nothing stored on the site. Topic question "¿Sobre qué querés hablar?" with the options Automatizar un proceso o construir software / Consultoría: saber por dónde empezar con IA / Capacitar a mi equipo / Todavía no sé (cal.com stores the Spanish text); `?tema=automatizacion|consultoria|capacitacion` from each service page preselects it.
- Booker, poster: the chosen day printed as halftone between the weekday and the month ("Monday", 21, "December"), with "30 minutes" and "Google Meet" at the foot; once a time is picked it adds the time.
- Booker, calendar: "Previous weeks", "Next weeks", "Available times" (until there is a day), "Morning", "Afternoon", "Evening", "Times in" and the visitor's time zone ("El Salvador (GMT-6)"), "No times in these weeks. Try the next ones."
- Booker, states: "Loading times", "We could not load the calendar." with "Try again"
- Booker, form: "Change time", heading "Tell us about your process", "Your name", "Your email", "Your company", "Your role" (Owner or general manager, Manager or department head, Part of the team, Other), "Your WhatsApp", "Include the country code if you are outside El Salvador.", "What would you like to talk about?", "Which process takes up your time?", "Two lines are enough."
- Booker, submit: "Confirm diagnostic", "Booking", "We send the invitation to your email with the link."; errors "This is missing.", "Pick an option.", "Check the email address.", "That time is no longer available. Pick another." and "We could not book it. Try again in a moment."
- Booker, confirmation: "All set, see you there", "We sent the invitation with the video call link to {email}.", "View or change the booking"

## Testimonial `/testimonio`

Not indexed and out of the menu, the footer and the sitemap: people get here
from the link the owner sends, almost always over WhatsApp. The form is at the
left and, from `lg`, a lilac poster at the right shows the testimonial while it
is written, under a halftone quotation mark; never an invented example. On a
phone the poster comes with the confirmation. `?evento=<slug>` arrives with that
event chosen and puts its name and photo in the link preview. It is stored in
Neon as pending and nothing is published by itself.

- Meta title: "Tell us how it went | Ai Labs"
- Meta title with `?evento=`: "{event}: tell us how it went | Ai Labs"
- Meta description: "Leave a testimonial about an event, a workshop or a project with Ai Labs. It takes two minutes and we read it before it goes on the site."
- H1: "Tell us how it went"
- Lead: "If you joined an event, a workshop or a project with us, your experience helps someone else decide. It takes two minutes."
- Field 1: "Which one were you part of?", "Pick an option"; the seven events with a page, "Another event or workshop" and "A project or training at my company"
- Field 2: "Your experience", "What you wanted to solve, what you took away and what changed after, in your own words."; under it, the count: "Between 40 and 500 characters", "{n} of at least 40", "{n} of 500", "{n} of 500, trim it a little"
- Field 3: "First and last name"
- Field 4: "What do you do?", "It goes next to your name. For example, sales manager."
- Field 5: "Email", "Not published. We only use it if something needs correcting with you."
- Field 6: "LinkedIn (optional)", "It helps us confirm who is writing. We do not publish it without asking you."
- Permission, a box that never arrives ticked and the sentence stored with each testimonial: "I am of legal age and I agree that Ai Labs may publish this text, with my name and what I do, on its site and social media. I can ask for it to be changed or removed whenever I want."
- Button: "Send testimonial", "Sending"
- Errors, each under its field: "Tell us which one it was.", "Write at least {min} characters.", "It has to fit in {max} characters.", "This is missing.", "Check the email address.", "Paste the link to your profile, like linkedin.com/in/your-name, or leave it empty.", "We need your permission to publish it."
- Not sent: "It could not be sent. What you wrote is still here; try again.", "We cannot receive testimonials right now. Save your text and try again later.", "We already have three testimonials from this email today. Save your text and try again tomorrow.", "A lot of them are coming in at once. Save your text and try again in an hour."
- Empty poster: "Write and see it here", "Your name", "What you do"
- Confirmation: "Thank you, {name}", "We have it. We read it before publishing it and, if something needs correcting, we will write to you at {email}.", "See events" → `/events`

## Brand `/brand`

The home hero with its own copy and the kit download (`/brand/ailabs-brand-kit.zip`, rebuilt with `pnpm brand:kit`). Then, in this order: logo, misuse, color, typography, halftone, photography, how we write and brand usage. Not in the header; the footer links it. No contact until there is a brand email.

- Meta title: "Brand guidelines and logo | Ai Labs"
- Meta description: "Download the Ai Labs logo as SVG and learn our colors, typefaces and the rules for showing and writing the brand the right way."
- Label: "Brand"
- H1: "Ai Labs brand guidelines"
- Lead: "The logo, the colors, the typefaces and how we write. What you need to show Ai Labs in an article, a presentation or an event."
- CTA: "Download the kit"
- Link: "See the logo"
- Note: "A ZIP with the logotype, the symbol and the icon as SVG."

### Logo

- Body: "Always use the original files. The logotype is the default; the symbol alone, when space is tight."
- Logotype: "The symbol and the name together. It is the default version."
- Symbol: "For the favicon, avatars and small spaces near the name."
- App icon: "The symbol on its tile. For profiles and apps."
- Controls: "Light background", "Dark background", "Download SVG", "Copy SVG", "SVG copied", "Could not copy"

### How not to use the logo

- Body: "The logo works as it comes. These are the changes we see most, and they break it."
- "Do not stretch or squash it"
- "Do not rotate it"
- "Do not change its colors"
- "Do not add shadows"
- "Do not place it on low contrast"
- "Do not crop it"

### Color

- Body: "Violet to accent, graphite and snow to read. These are the site values in its light theme."
- Violet `#614AFC`: "Buttons, links and accents. Never the background of every section."
- Graphite `#16131F`: "Text on light backgrounds."
- Snow `#F5F4F8`: "Light theme paper and text on dark."
- Night `#0F0D17`: "Dark bands that do not change with the theme."
- Lilac `#D6CFFD`: "Soft paper under photos and in details."
- Sheet `#1E1E22`: "The footer, the same in both themes."
- Subtitle: "The logo inks"
- Body: "The logotype and the symbol carry their own inks, different from the site's. Use the file as it comes."
- Logo violet `#8B7BC7`: "The dot and “Ai”, on any background."
- Logo grey `#303030`: "The rest, on a light background."
- Logo light `#EDEDED`: "The rest, on a dark background."

### Typography

- Body: "Two free families from Google Fonts: Plus Jakarta Sans for headlines and DM Sans for everything else."
- Plus Jakarta Sans: "Headlines. Weight 600, tight tracking." Sample: "We automate the work that repeats"
- DM Sans: "Text, buttons and interface. Weights 400 and 600." Sample: "Book a 30-minute diagnostic and tell us how your team works today."
- Link: "See on Google Fonts"

### Halftone

- Body: "The dot is our signature. We print the symbol, the icons and the program marks as a dot screen."
- "It is an accent: one element per block, never a background for everything."
- "Photos stay photos. We never turn them into dots."
- "It moves when you touch it. Only the opening symbol moves on its own."

### Photography

- Body: "Real Ai Labs photos, only where people are the point: workshops, events and teams at work."
- We use: "Real photos of our workshops and events", "People working with their own tools", "Natural light and unposed framing"
- We avoid: "Robots, neon brains or server rooms", "Gradients that say “AI” without showing anything", "Stock photos of people posing"

### How we write

- Body: "In the first person plural. Direct, concrete and with no promises we cannot show."

| We write | We avoid |
| --- | --- |
| Ai Labs | AI Labs, AiLabs, Ailabs, AI-Labs |
| We are, we build, book, tell us | “Ai Labs does”, the company |
| Members of the community programs | Ambassadors, official partners |
| Scope and quote before we start | Prices, “fixed price”, fixed timelines |
| More than 60 AI events since 2025 | Unconfirmed metrics, “leaders”, “#1” |
| One idea per sentence, with a period | Long dashes as connectors |

### Using the brand

- "You can use the logo to talk about Ai Labs, one of our events or work we did together."
- "Do not use it to suggest that we endorse you or that we are partners when we are not."
- "Do not merge it with another logo into one sign or put it on products for sale."

## Legal

`/privacy` and `/terms` are rewritten separately: no accounts, no database and
no analytics. The only data that leaves the site is the booking on cal.com.
