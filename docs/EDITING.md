# Editing programmes and events (no code needed)

Everything the site says about programmes and events lives in two files:

- `content/programmes.json`: the 12 programmes
- `content/events.json`: the challenges on the Events page

Every page reads from these files: the four views of each programme, the share preview, the finder, the
cost estimator, the proposal brief, compare and the shortlist. **Change a fact once, and it changes everywhere.**

## How to make a change

1. Open the file on GitHub and press the pencil icon (Edit).
2. Change the text between the quotes. Keep the quotes, commas and brackets as they are.
3. Update `lastVerified` to today's date (`YYYY-MM-DD`), and `source` if the fact came from somewhere new.
4. Commit. Once the repository is connected to Vercel, the site rebuilds by itself in about a minute.

If something is wrong, **the site does not go live with the mistake**: the build stops and says exactly what to fix:

```
content/programmes.json has 1 problem(s):
  • item 1 ("immersion"), field "fee.source": say where the price was found
```

The live site stays on the last good version until the file is fixed. To check before committing, run `npm run check-content`.

## The rules the check enforces

| Field | What it needs |
|---|---|
| `id` | Lower-case letters, numbers and dashes. Used in the link, so don't change it once shared. |
| `title`, `tagline` | Short title (3+ characters) and one sentence (10+ characters). |
| `entry` | `"individual"` (a student joins alone) or `"cohort"` (a college books a group). |
| `cadence` | One of `weekly`, `bi-weekly`, `weekends`, `monthly`, `multi-day`, `self-paced`, `project-based`, `not-stated`. |
| `commitment` | Optional. The schedule in InteractUp's own words, shown as is. |
| `fee` | `{"status": "unknown"}` until checked. `"free"` and `"paid"` need a `source` saying where it was confirmed. Paid can add `price` or `ratePerStudentDay` (whole rupees). |
| `days`, `minCohort` | Required for cohort programmes, e.g. `"days": {"min": 2, "max": 7}`, `"minCohort": 20`. |
| `goals` | One or more of `speaking`, `wellness`, `skills`, `startup`, `networking`, `career`, `creative`, `social-impact`, `college-trip`. The first one is the main goal the finder uses. |
| `highlights` | At least one `{"name": "...", "detail": "..."}`. |
| `partnerIdeas`, `clubIdeas` | At least two ideas each. Always shown as proposals, never promises. |
| `actions.student` | Individual programmes: a link (`{"kind": "link", "label": "...", "href": "https://..."}`). Cohort programmes: `{"kind": "share", "door": "college"}`, because students can't join alone. |
| `actions.community` | `attend` is a link; `propose` is `{"kind": "draft"}`. |
| `featured`, `inviteOnly`, `city`, `groupSize`, `included`, `onlyFor` | Optional. `onlyFor` is `"mba-ca"` or `"working"`. |
| `sourceUrl`, `lastVerified` | Where the facts came from, and when they were last checked. Records older than 30 days are flagged. |

Events need `id`, `title`, `kind` (`competition`, `workshop`, `challenge` or `meetup`), `summary`, `register`
(label and link), `source` and `lastVerified`. Add `startsAt`, `endsAt` and `registrationDeadline` only when they are
confirmed, as date-times with the India offset, e.g. `"2027-01-15T18:00:00+05:30"`. With a date, an event appears on
the calendar with an "Add to calendar" reminder and a real status (Open for registration, Closing soon, Registration
closed). Without one, it honestly says "Check registration".

## Adding a programme

Copy a similar programme's whole `{ ... }` block, paste it after it (with a comma between blocks), give it a new `id`,
and change the facts. Pick a similar programme to copy: a cohort one for college bookings, an individual one otherwise.
