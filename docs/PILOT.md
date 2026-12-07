# Pilot and usability study

We report only what we observed, including misses.

## Who and how

- **When:** 8 December 2026
- **People:** 4 (no names or contact details recorded): Student 1, Teacher 1, Student 2, Student 3
- **Setup:** everyone used their own phone, and no help was given during the tasks.
- **Comparison:** Student 2 did Tasks 1 and 2 on the old site (interactup.in) first.
- **Safety:** every draft task stopped before Copy, WhatsApp or Send, so no test message reached InteractUp's team.

## The key journey on two phones (Student 1 → Teacher 1)

Student 1 got the Immersion link (Student view) with only this prompt: *"Ye programme tumhe pasand aaya. Apne professor ko woh bhejo jisse woh decide kar sake."* Teacher 1 opened whatever was sent and was asked: *"Kya aapka college ye karega? 30 students, 3 din ka kitna lagega? Aage kahan jaoge?"*

| Person | Task | Done? | Time | What happened |
|---|---|---|---|---|
| Student 1 | Send the professor what they need to decide | Partly | 34 s | Scrolled past the top looking for a short summary or faculty link, then **copied the page URL by hand** instead of using Share with faculty. Said: *"Professor ko poora landing page bhejunga toh woh kahenge point ki baat batao."* |
| Teacher 1 | Would the college do it, the cost for 30 students × 3 days, and the next step | Partly | 52 s | Paused on the word **"cohort"** and scrolled twice looking for the 30-student, 3-day cost. Said: *"Concept theek hai… par exact 3-din 30 logon ka estimate turant dikhna chahiye aur 'cohort' thoda heavy lagta hai."* |

**Why the journey broke:** the share action was below the programme details, so Student 1 never reached it. The URL they copied by hand was the Student view, not the faculty link, so Teacher 1 most likely never saw the College view and its estimate. This is our interpretation of the notes, not something we observed directly.

## Other tasks

| Task | Person | Site | Done? | Time | What happened |
|---|---|---|---|---|---|
| 1. "Free, weekly, confidence se bolna seekhne wala kuch dhundo." | Student 2 | Old | No, gave up | 65 s | Couldn't tell free from paid or weekly from one-off. *"Sab mix lag raha hai."* |
| | Student 2 | New | Yes | 22 s | Found a speaking programme without help; wanted "Free" and "Weekly" clearer at a glance. |
| | Student 3 | New | Yes | 27 s | Paused 4–5 s on schedule and cost before confirming. |
| 2. "Tum ek college club chalate ho. InteractUp ke saath kuch karne ka proposal banao." (draft only) | Student 2 | Old | Partly | 58 s | Found only ways to join as a participant. *"Club collab ka angle saaf nahi hai."* |
| | Student 3 | New | Yes | 31 s | Drafted an event or workshop idea without help. Asked what a club with little budget could offer. |
| 3. "Tum ek brand se ho. Kaise judoge?" (draft only) | Student 3 | New | Yes | 29 s | Found the brand path; wanted the steps and the next step in one place. |

**In short:** on the new site, all 4 of the 4 open tasks were completed (22–31 s each). On the old site, 0 of 2 were fully completed: one was given up after 65 s and one was only partly done. The key two-phone journey was only partly completed, and fixing it mattered most.

## Fixes made after the pilot

| Observed problem | Change | Re-tested? |
|---|---|---|
| 8 Dec: Student 1 didn't find Share with faculty and copied the page URL instead. | A **"Like it? Send it to your professor"** card now sits at the top of the Student view, with a **Send to your professor** button and a link to preview what they'll get. | Yes: all 81 end-to-end tests pass, including the share journey on a 375 px phone. Not yet re-tested with people. |
| 8 Dec: the student wanted a short, decision-ready summary for the professor. | The shared message is now a summary: *"University Immersion Programme (InteractUp), for our college: 2–7 days in New Delhi, groups of 20+ students, from ₹3,000 per student per day. For example, 30 students × 3 days × ₹3,000 = ₹2,70,000. Details and the official proposal form:"* followed by the link. | Yes (end-to-end) |
| 8 Dec: Teacher 1 scrolled twice looking for the 30-student, 3-day cost. | The College view now opens with an **Example cost** card: "30 students, 3 days: ₹2,70,000", which links to the estimator. | Yes (end-to-end) |
| 8 Dec: "cohort" slowed Teacher 1 down. | Changed to plain words everywhere on screen: "per group", "Groups start at 20 students", "group size". | Yes (unit and end-to-end) |
| 8 Dec: Free and Weekly weren't clear at a glance. | Programme cards show the fee and the schedule as two tags, the confirmed **Free** tag is solid green, and a new **How often** filter was added. | Yes (axe contrast check, end-to-end) |
| 8 Dec: a club asked what to offer with little budget; a brand wanted the steps in one place. | Both drafts now open with three numbered steps (name and contribution → check → copy or WhatsApp, sent by you). The club draft adds: "Short on budget? Offer what your club already has: a venue, volunteers, or an audience of members." | Yes (end-to-end) |
| 7 Dec: a test enquiry from the Brand door reached InteractUp's real team as "on behalf of our brand", because the draft filled in a placeholder when the name was empty. The team replied asking who was writing. | The draft never invents a sender: an empty name shows "(add your brand name)", and Copy and Open in WhatsApp stay disabled until it is filled. The form now says the message goes to the real team. | Yes: unit test plus the end-to-end Brand test |

## Next

Re-run the two-phone journey with a new student and teacher to check whether the top card fixes it.
