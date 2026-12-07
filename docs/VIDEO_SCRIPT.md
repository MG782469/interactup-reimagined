# Walkthrough video

**Watch:** https://youtu.be/o5LsOEAMX0c (3:08, 1080p, voice and captions)

## How it is made

1. The author records each line below as voice.
2. `scripts/video/record2.cjs` films every scene on the live site, timed to the length of its voice line. While filming it also checks the journey, for example: the professor's phone is a fresh browser with nothing saved, and it opens on the College view; 40 students × 3 days shows ₹3,60,000.
3. `scripts/video/compose2.py` cuts each scene to its line, adds the captions (timed to the spoken words), and joins it all into one MP4. `scripts/video/trust.html` is the closing slide.

## Script

| # | Time | On screen | Voice |
|---|---|---|---|
| 0 | 0:00 | Title card | Hi, we are Team InnoVerse, and I'm Manas Girdhar. This is InteractUp, reimagined: our redesign for the Nexus Hackathon. |
| 1 | 0:10 | interactup.in today: home, then Immersion | InteractUp has great programmes, like University Immersion. But a student who loves Immersion can't join alone, and has no easy way to take it to a professor. Brands and clubs get one WhatsApp number, and no idea what to propose. |
| 2 | 0:29 | Home: 3D doors, then the demo switches Student → College | Our idea: one community, four doors. Students, colleges, brands and clubs each walk through their own door. Here's the same programme, seen by a student, then by a college. Same facts, a different next step. |
| 3 | 0:49 | Student's phone: no Apply button, share panel, Copy faculty link | A student opens Immersion. There's no Apply button, because colleges book it. Instead, they see exactly what their professor will receive, and copy the faculty link. |
| 4 | 1:04 | Professor's phone: College view, estimator 40, then 10 | The professor opens that link and lands straight on the College view. The estimator shows the maths: forty students for three days is three lakh sixty thousand. Enter ten, and it says cohorts start at twenty. |
| 5 | 1:22 | Proposal brief page | One more click gives a one-page proposal brief with those exact numbers, ready to save as a PDF and forward to the HOD. |
| 6 | 1:33 | Finder: speak/weekly/free, then career/free → honest zero | The circle finder asks only what changes the answer, and explains every result. Speak with confidence, weekly, free: Certified Fluency Coaching, and here's why. Grow my career, free only: nothing qualifies, and it says so honestly, instead of showing a paid option as free. |
| 7 | 1:58 | Save two, Shortlist, Compare | Save programmes to a shortlist, with no login, and send the whole list as one link. Or compare any two side by side. Where InteractUp hasn't published something, it says "not published". |
| 8 | 2:15 | Brand draft, then Club: Attend / Propose | A brand gets a real enquiry draft: their name, a contribution like a live product brief, and the exact message before they copy it. A club chooses separately between attending an event and proposing a collaboration. |
| 9 | 2:34 | हिंदी, Midnight, events calendar | The site speaks Hindi with one tap, has a Midnight theme, and its events calendar shows only confirmed dates, never guesses. |
| 10 | 2:44 | Trust slide, then "One community, four doors" | Every fact has a source, the build stops if one is missing, and InteractUp's team can update programmes without touching code. Forty-four unit tests and eighty-one end-to-end tests run on phone and desktop. One community, four doors. Thank you. |

Nothing in the video sends a real message: the brand draft is only previewed, and no form is submitted.
