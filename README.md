<div align="center">

# InteractUp, reimagined

### One community, four doors

A concept redesign of [interactup.in](https://www.interactup.in/) for the **InteractUp Nexus Hackathon 2026**, by Team InnoVerse (Manas Girdhar, solo).

[![Live site](https://img.shields.io/badge/Live%20site-open-6d4aff?style=for-the-badge)](https://interactup-reimagined-six.vercel.app)
[![Walkthrough video](https://img.shields.io/badge/Video-3%20min-ef4d5a?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/o5LsOEAMX0c)
[![Try the key journey](https://img.shields.io/badge/Try%20it-in%2030%20seconds-0f9d58?style=for-the-badge)](https://interactup-reimagined-six.vercel.app/programmes/immersion?door=student)

![Unit tests](https://img.shields.io/badge/unit%20tests-44%20passing-0f9d58)
![End-to-end tests](https://img.shields.io/badge/e2e%20tests-81%20passing-0f9d58)
![Accessibility](https://img.shields.io/badge/axe%20WCAG%202.1%20AA-0%20serious%20issues-0f9d58)
![Lighthouse](https://img.shields.io/badge/Lighthouse%20mobile-92--97%20%2F%20100%20%2F%20100-e8930c)

<a href="https://youtu.be/o5LsOEAMX0c"><img src="docs/readme/video.png" alt="Walkthrough video: InteractUp, reimagined. Click to watch on YouTube." width="760"></a>

<sub>▶ Click to watch the 3-minute walkthrough, with voice and captions.</sub>

</div>

> [!NOTE]
> This is a concept redesign, **not the official InteractUp website**. Every sign-up, proposal and enquiry goes to InteractUp's own forms and WhatsApp. The site stores no visitor data, and every page is marked `noindex` so it is never mistaken for the real site in search.

---

## Contents

[Try it in 30 seconds](#try-it-in-30-seconds) · [The problem](#the-problem) · [The idea](#the-idea-one-community-four-doors) · [Features](#features) · [Screenshots](#screenshots) · [Why you can trust it](#why-you-can-trust-it) · [Quality](#quality-measured) · [How it is built](#how-it-is-built) · [Run it](#run-it) · [Editing content](#editing-content-no-code-needed) · [Credits](#credits-and-ai-disclosure)

## Try it in 30 seconds

1. On your phone, open the [University Immersion Programme as a Student](https://interactup-reimagined-six.vercel.app/programmes/immersion?door=student). It has no Apply button, because only colleges can book it.
2. Tap **Copy faculty link** and send it to a second phone (WhatsApp works).
3. On the second phone, the link opens straight on the **College view**: duration, cohort size, cost basis and a live cost estimate.
4. Type `40` students, then tap **Proposal brief for your HOD (PDF)** to get a one-page brief, ready to forward.

We checked this exact journey on two real phones over WhatsApp: the link opened on the College view.

## The problem

We studied interactup.in on 7 December 2026. It has strong parts: a 3-question circle finder, a college Immersion page with a proposal form, and official forms for every initiative. But:

| On interactup.in today | What that means |
|---|---|
| Almost every button says "Apply" or "Open form" | A student who loves the Immersion programme **can't join it alone**, and has no easy way to take it to a professor |
| The finder lists results without saying why | Visitors can't tell why a programme fits them, or whether "free" is confirmed |
| Colleges must find `immersion.html` on their own | The people who discover the programme (students) aren't the ones who book it (colleges) |
| Brands and clubs get one WhatsApp number | They have no idea what to propose, so enquiries are vague |
| Competitions show no dates or status | Nobody knows what is open, closing or over |

## The idea: one community, four doors

The same programme is explained for whoever is asking. A visitor picks a door (optional), and the programme page keeps its title and layout while the details and the next step change.

| Door | Sees first | Next step |
|---|---|---|
| 🟣 **Student** | What you will do, fee, schedule | **Apply** on the official form, or **Share with faculty** when only colleges can book |
| 🟢 **College** | Duration, cohort size, cost basis, live estimate | **View official programme** (its Request proposal form) and a **one-page brief** for the HOD |
| 🟠 **Brand** | Who takes part, formats | **Draft an enquiry**: name, contribution, preview, then copy or open in WhatsApp |
| 🔴 **Club** | Next confirmed dates, or an honest "none yet" | **Attend an event** or **Propose a collaboration** (two separate actions) |

```mermaid
flowchart LR
  S["🟣 Student opens Immersion<br/>(no Apply: colleges book it)"] -->|Copy faculty link| L["Link with ?door=college<br/>preview card says 'Faculty view'"]
  L -->|WhatsApp| P["🟢 Professor lands on<br/>the College view"]
  P --> E["Cost estimate<br/>40 × 3 days × ₹3,000 = ₹3,60,000"]
  E --> B["One-page brief<br/>for the HOD (PDF)"]
  E --> O["InteractUp's official<br/>Request proposal form"]
```

A door in the link always wins (`?door=college`), then the visitor's saved choice, then a neutral view. Browser Back returns to the previous view.

## Features

**For every visitor**
- **Home with four doors:** small 3D doors that swing open when you point at them, and a live "one programme, four doors" demo.
- **Find your circle** (`/circle`): asks only the questions that change the answer. Results show 0, 1 or 2 programmes, each with its reasons and where its fee comes from. When nothing fits, it says so honestly instead of passing off a paid option as free.
- **All 12 programmes** (`/programmes`), filterable by cost status (free, paid, not confirmed), who joins, and goal.
- **Shortlist** (`/shortlist`): save programmes with ☆, no login, and share the whole list as one link.
- **Compare** (`/compare`): any two programmes side by side. Anything InteractUp hasn't published says **"Not published"**. Works without JavaScript.
- **Events** (`/events`): a status only when there is a real date, with the event date and the registration deadline kept apart. A month calendar shows only confirmed dates, and "Add to calendar" (`.ics`) appears only for a confirmed time.
- **हिंदी** with one tap for the site's own words (navigation, questions, buttons, finder reasons, estimator). Programme names and facts stay as InteractUp publishes them.
- **Midnight theme:** a dark mode that follows the device until you choose, with no flash on load.

**For students and colleges**
- **Share with faculty:** a tilting 3D phone shows the exact link card the professor will receive. Every programme and door has its own link-preview image (`/og/[id]?door=college`).
- **Cost estimator:** shows the working (`30 students × 3 days × ₹3,000 = ₹2,70,000`) from the rate InteractUp publishes, and says that cohorts start at 20.
- **Proposal brief** (`/programmes/[id]/brief`): a one-page A4 brief with the chosen numbers, ready to save as PDF. It is clearly marked as not an official InteractUp document.

**For brands and clubs**
- **Enquiry drafts:** the message always names a programme, a contribution and a request. Copy and WhatsApp stay disabled until a real name is entered, and the site never claims a message was sent.
- **Club actions:** attending an event and proposing a collaboration are two separate paths.

**Small things that matter**
- On phones, a sticky button shows the one action that matters for the chosen door, and never covers the last item.
- Switching views morphs the details in place (View Transitions). All motion turns off with `prefers-reduced-motion`.
- The door selector is a real radio group with arrow keys, Home and End.

## Screenshots

<p align="center"><img src="docs/readme/phones.png" alt="Four phone screens: home with doors, share with faculty, College view with the estimator, and finder results with reasons" width="900"></p>
<p align="center"><sub>Phone: home · share with faculty · College view and estimator · finder with reasons</sub></p>

| | |
|---|---|
| <img src="docs/readme/home.png" alt="Home page with four doors and the one-programme demo"> | <img src="docs/readme/brief.png" alt="One-page proposal brief for 40 students and 3 days"> |
| **Home:** four doors and a live demo | **Proposal brief** for the HOD, with the chosen numbers |
| <img src="docs/readme/compare.png" alt="Compare table: University Immersion Programme and Connect Circle"> | <img src="docs/readme/calendar.png" alt="Events page with honest statuses and a month calendar"> |
| **Compare:** "Not published" instead of guesses | **Events:** a status only from a real date |
| <img src="docs/readme/midnight-hindi.png" alt="Home page in Hindi with the Midnight theme"> | |
| **हिंदी + Midnight** in two taps | |

## Why you can trust it

- **Every fact has a source.** Each programme records where its facts came from (`sourceUrl`, `source`) and when they were last checked (`lastVerified`). A fee stays "not confirmed" until a source says otherwise.
- **Each fact is stored once.** The College view, the share preview, the finder, the estimator, the brief and compare all read the same record.
- **The build stops on a mistake.** If a record has no source, misses an action for any door, or gives a college-only programme an Apply button, `npm run build` fails with a plain message such as:
  ```
  content/programmes.json has 1 problem(s):
    • item 1 ("immersion"), field "fee.source": missing (this field is required)
  See docs/EDITING.md for what each field needs.
  ```
- **Nothing is invented.** No testimonials, logos, member counts or dates were made up. Where InteractUp hasn't published something, the site says so.
- **Nothing is sent on your behalf.** Drafts are copied or opened in WhatsApp by the visitor. The site has no backend and stores nothing about visitors.

## Quality, measured

| Check | Result |
|---|---|
| Unit tests (Vitest): content rules, door rules, estimator, drafts, event status, calendar, Hindi, finder (including an invariant over all 144 answer combinations) | **44 passing** |
| End-to-end tests (Playwright) on a 375 px phone and on desktop: the share journey, door rules, finder, events, brief, shortlist, compare, Hindi, Midnight, every page | **81 passing**, 1 phone-only test skipped on desktop |
| Accessibility (axe, WCAG 2.1 A and AA) on every page, both viewports, light and Midnight | **0 serious or critical issues** |
| Lighthouse on the live site, mobile: Performance / Accessibility / Best Practices | **92–97 / 100 / 100** (desktop 100 / 100 / 100) |
| Real-device check: faculty link sent over WhatsApp between two phones | Opened on the College view |
| Pilot with 4 people on their own phones (8 Dec), no help given | New site: 4 of 4 tasks completed in 22–31 s. Old site: 0 of 2 fully completed. The key share journey was only partly completed, and we fixed what we saw ([docs/PILOT.md](docs/PILOT.md)) |

Lighthouse SEO reads 63 only because every page is deliberately `noindex`.

## How it is built

**Stack:** Next.js 15 (App Router, TypeScript strict), React 19, Tailwind CSS v4, zod, Vitest, Playwright with axe-core, hosted on Vercel. Fonts (Space Grotesk, Inter) are self-hosted with Fontsource.

```
content/                 programmes.json, events.json: all the facts, editable without code
src/content/             zod schema, friendly content checks, event status and calendar logic
src/lib/                 finder, doors, fees and labels, shortlist, Hindi words, theme and motion
src/components/          DoorSwitch, ProgrammeView, ShareWithFaculty, Estimator, CircleFinder, …
src/app/
  page.tsx               home with the four doors
  circle/                find your circle
  programmes/            all programmes; [id] door views; [id]/brief one-page brief
  shortlist/  compare/   saved programmes, side-by-side table
  events/                challenges, calendar, [id]/ics calendar files
  partner/  about/       brand, club and college routes; what changed and why
  og/[id]/               link-preview images per programme and door
tests/                   unit tests          e2e/   Playwright + axe
docs/                    EDITING.md, PILOT.md, VIDEO_SCRIPT.md
scripts/video/           how the walkthrough video was recorded and put together
```

**Design choices**
- Keeps InteractUp's own identity: cream, black ink, hard shadows, bold type.
- Each door colour is paired with a text colour that passes contrast (for example ink on orange 7.68:1). Orange and red are never used for small text on cream.
- Motion explains a change and nothing else. There are no carousels or counting numbers, and the essential text is always visible.

## Run it

```bash
npm install
npm run dev              # http://localhost:3000
npm test                 # unit tests
npm run test:e2e         # Playwright; starts a dev server if none is running
BASE_URL=https://interactup-reimagined-six.vercel.app npm run test:e2e   # test the live site
npm run lint && npm run typecheck && npm run build
```

## Editing content (no code needed)

All programme facts live in [`content/programmes.json`](content/programmes.json) and events in [`content/events.json`](content/events.json). InteractUp's team can open the file on GitHub, press Edit, change a fact and commit; once the repository is connected to Vercel, the site rebuilds itself. The full guide is [docs/EDITING.md](docs/EDITING.md).

- A fee is `unknown` until checked. To mark it `free` or `paid`, add a `source` saying where it was confirmed.
- Update `lastVerified` (YYYY-MM-DD) when you re-check a record. Records older than 30 days are flagged.
- `npm run check-content` checks the files before you commit.
- To show an event's status, add `registrationDeadline`. To allow "Add to calendar", add both `startsAt` and `endsAt`.

**If InteractUp adopts this site:** remove `robots: { index: false, follow: false }` in `src/app/layout.tsx`, remove the concept notice in the footer, and set `NEXT_PUBLIC_SITE_URL` to the real domain.

## Credits and AI disclosure

- **Concept, decisions and review:** Manas Girdhar (Team InnoVerse, solo).
- **Claude (Anthropic), via Claude Code:** wrote most of the code, tests and documentation drafts under the author's direction, and helped collect and check facts from interactup.in.
- **ChatGPT (OpenAI):** reviewed the concept document over three rounds.
- **Sources:** interactup.in, its circle finder (every result card) and interactup.in/immersion.html, read on 7 December 2026.

InteractUp's name and programmes belong to InteractUp. This project is not affiliated with or endorsed by InteractUp.
