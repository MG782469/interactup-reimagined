# InteractUp, reimagined

**One community, four doors.** A concept redesign of [interactup.in](https://www.interactup.in/) for the InteractUp Nexus Hackathon 2026.

> This is not the official InteractUp website. Every sign-up, proposal and enquiry goes to InteractUp's own forms and WhatsApp. The site stores no visitor data.

**Live:** https://interactup-reimagined-six.vercel.app

**Walkthrough video (3 min, with voice):** https://youtu.be/o5LsOEAMX0c

**Try this first:** open the [Immersion programme as a Student](https://interactup-reimagined-six.vercel.app/programmes/immersion?door=student), tap **Copy faculty link**, open that link in another browser, and see the College view with the cost basis and the official proposal page.

## The idea

The live site already has good parts: a 3-question finder, a college Immersion page and official forms. What it lacks is a way for each visitor to find *their* next step. So the same programme is shown four ways:

| Door | Sees first | Next step |
|---|---|---|
| Student | What you will do, fee, schedule | **Apply** on the official form, or **Share with faculty** for programmes only colleges can book |
| College | Duration, cohort size, cost basis, live cost estimate | **View official programme** (its Request proposal form) |
| Brand | Who takes part, formats | **Draft an enquiry**: preview, edit, copy or open in WhatsApp |
| Club | Upcoming dates, or an honest empty state | **Attend an event** or **Propose a collaboration** (two separate actions) |

A door in the link wins (`?door=college`), then the visitor's saved choice, then a neutral view. Browser Back returns to the previous view.

## What's in it

- **Home:** four small 3D doors that swing open when you point at them (the headline takes on each door's colour), and a live "one programme, four doors" demo.
- **Find your circle** (`/circle`): goal-first questions. Results show 0, 1 or 2 programmes, each with the reasons it fits and where its fee comes from. When nothing fits, it says so and what it left out. A profile question appears only when it would change the result.
- **Programmes** (`/programmes`): all 12, filterable by cost status, who joins, and goal.
- **Programme pages:** four door views over one stable layout, with a sticky action on phones. Switching views morphs the details in place (View Transitions; instant with reduced motion). The role selector is a radio group with arrow keys.
- **Share with faculty:** a tilting 3D phone mock-up of the link card the professor will receive. The link preview image is generated per door (`/og/[id]?door=college`).
- **Proposal brief** (`/programmes/immersion/brief`): from the College view's estimator, a one-page A4 brief with the chosen numbers, for the HOD or IQAC. Save as PDF from the print dialog. Marked as not an official InteractUp document.
- **Shortlist** (`/shortlist`): save programmes with ☆, kept on the device (no account). Share the whole shortlist as one link.
- **Compare** (`/compare`): any two programmes side by side; "Not published" where InteractUp hasn't said. Works without JavaScript.
- **Midnight theme:** a dark mode that follows the device until you choose, with no flash on load. Every page passes axe in both themes.
- **हिंदी:** a Hindi toggle for the site's own words (navigation, questions, buttons, finder reasons, estimator). Programme names and facts stay as InteractUp publishes them.
- **Events** (`/events`): the event date and the registration deadline are separate. A status is shown only when there is a date. A verified closure overrides any countdown. A month calendar shows only confirmed dates, and "Add to calendar" appears only for a confirmed time.
- **Partner** (`/partner`): the college route, a brand enquiry draft, a club proposal, and InteractUp's own chapter form.
- **About** (`/about`): mission, pillars, and a table of what this redesign changes and why.

## Quality, measured

| Check | Result |
|---|---|
| Unit tests (Vitest): content rules, door rules, estimator, drafts, event status, finder (including an invariant over all 144 answer combinations) | 44 passing |
| End-to-end (Playwright), on a 375 px phone and on desktop: key journeys, the share path, the finder, events, every page | 81 passing, 1 phone-only test skipped on desktop |
| Accessibility (axe, WCAG 2.1 A/AA) on every page, both viewports | 0 serious or critical issues |
| Lighthouse on the live site (mobile, 3 key pages): Performance / Accessibility / Best Practices | 92–97 / 100 / 100 (desktop: 100 / 100 / 100) |

Lighthouse SEO shows 63 only because every page is deliberately `noindex` (see below).

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm test               # unit tests
npm run test:e2e       # Playwright; starts a dev server on port 3100 if none is running
BASE_URL=https://interactup-reimagined-six.vercel.app npm run test:e2e   # test a deployment
npm run lint && npm run typecheck && npm run build
```

## Editing content

All programme facts live in `content/programmes.json` and events in `content/events.json`, so InteractUp's team can edit them on GitHub without touching code. The step-by-step guide is [docs/EDITING.md](docs/EDITING.md). Official links are in `src/content/official.ts`.

- Each fact is stored once. The College view, the share preview, the finder and the cost estimate all read the same numbers.
- A fee is `unknown` until checked. To mark it `free` or `paid`, add a `source` saying where you confirmed it.
- Update `lastVerified` (YYYY-MM-DD) whenever you re-check a record. Records older than 30 days are listed by `staleRecords()`.
- `npm run check-content` checks the files before you commit. A mistake is reported by file, item and field, in plain words.
- `npm run build` **fails** if a record has no source, misses an action for any door (including both Club actions), or gives a programme only colleges can book an Apply button for students.
- To publish an event status, add `registrationDeadline`. To allow "Add to calendar", add both `startsAt` and `endsAt`.

## If InteractUp adopts this site

Remove `robots: { index: false, follow: false }` in `src/app/layout.tsx`, remove the concept notice in the footer, and set `NEXT_PUBLIC_SITE_URL` to the real domain.

## Sources

Facts were copied on 7 December 2026 from interactup.in, its circle finder (every result card), and interactup.in/immersion.html.

## Stack

Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4, zod, Vitest, Playwright with axe-core, Vercel. The fonts (Space Grotesk, Inter) are self-hosted from @fontsource.
