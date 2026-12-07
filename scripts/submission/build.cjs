// Builds the Round 1 submission document.
// Usage: node scripts/submission/build.cjs <shotsDir> <out.docx> [liveUrl] [driveFolderUrl]
// shotsDir holds the phone shots and journey.png; desktop shots come from docs/readme.
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, ImageRun, ExternalHyperlink, LevelFormat, BorderStyle, Footer, Header, PageNumber, VerticalAlign,
} = require("docx");

const [, , shotsDir, outFile, liveArg, driveArg] = process.argv;
const LIVE = liveArg || "https://interactup-reimagined-six.vercel.app";
const DRIVE = driveArg || "";
const VIDEO = "https://youtu.be/o5LsOEAMX0c";
const REPO = "https://github.com/MG782469/interactup-reimagined";
const TRY = `${LIVE}/programmes/immersion?door=student`;
const README_SHOTS = path.join(__dirname, "../../docs/readme");

const FONT = "Arial";
const INK = "121212", MUTED = "5B544B", CREAM = "FFF8EE", SOFT = "FFF3DF";
const DOOR = { student: "6D4AFF", college: "0F9D58", brand: "E8930C", club: "EF4D5A" };

const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const todo = (text) => new TextRun({ text: `[${text}]`, font: FONT, bold: true, highlight: "yellow" });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [t(children)], spacing: { after: 120 }, ...o });
const h1 = (text, o = {}) => new Paragraph({ text, heading: HeadingLevel.HEADING_1, ...o });
const h2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2 });
const bullet = (children) => new Paragraph({ children: Array.isArray(children) ? children : [t(children)], numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 } });
const link = (text, url) => new ExternalHyperlink({ link: url, children: [t(text, { style: "Hyperlink" })] });
const small = (text) => p([t(text, { size: 17, color: MUTED })]);
const img = (file, w, h, alt) => new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: w, height: h }, altText: { title: alt, description: alt, name: path.basename(file) } });
const centre = (children, after = 80) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after }, children });

function callout(children, colour = DOOR.student) {
  return new Paragraph({
    shading: { type: ShadingType.CLEAR, color: "auto", fill: SOFT },
    border: { left: { style: BorderStyle.SINGLE, size: 24, color: colour, space: 8 } },
    spacing: { before: 80, after: 200 },
    children,
  });
}

const W = 9638; // A4 text width at 2 cm margins (DXA)
const line = { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB" };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
function table(cols, rows, { header = true, fills = [] } = {}) {
  const total = cols.reduce((a, b) => a + b, 0);
  const widths = cols.map((c) => Math.round((c / total) * W));
  widths[widths.length - 1] += W - widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) =>
      new TableRow({
        tableHeader: header && ri === 0,
        cantSplit: true,
        children: r.map((cell, ci) =>
          new TableCell({
            width: { size: widths[ci], type: WidthType.DXA },
            borders: { top: line, bottom: line, left: line, right: line },
            shading: header && ri === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: SOFT } : fills[ri]?.[ci] ? { type: ShadingType.CLEAR, color: "auto", fill: fills[ri][ci] } : undefined,
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [new Paragraph({ children: typeof cell === "string" ? [t(cell, { bold: header && ri === 0, size: 19 })] : cell })],
          }),
        ),
      }),
    ),
  });
}

/** Big-number tiles in a row. */
function stats(items) {
  const w = Math.floor(W / items.length);
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: items.map(() => w),
    rows: [
      new TableRow({
        children: items.map(([big, label, colour]) =>
          new TableCell({
            width: { size: w, type: WidthType.DXA },
            borders: { top: { style: BorderStyle.SINGLE, size: 18, color: colour }, bottom: none, left: none, right: none },
            margins: { top: 100, bottom: 100, left: 80, right: 80 },
            children: [
              new Paragraph({ children: [t(big, { bold: true, size: 40 })] }),
              new Paragraph({ children: [t(label, { size: 17, color: MUTED })] }),
            ],
          }),
        ),
      }),
    ],
  });
}

/** Images side by side, each with a caption under it. */
function gallery(items, w, h) {
  const cw = Math.floor(W / items.length);
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: items.map(() => cw),
    borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
    rows: [
      new TableRow({
        cantSplit: true,
        children: items.map(([file, caption]) =>
          new TableCell({
            width: { size: cw, type: WidthType.DXA },
            borders: { top: none, bottom: none, left: none, right: none },
            verticalAlign: VerticalAlign.TOP,
            children: [centre([img(file, w, h, caption)], 40), centre([t(caption, { size: 16, color: MUTED })], 160)],
          }),
        ),
      }),
    ],
  });
}

const phone = (f) => path.join(shotsDir, f);
const desk = (f) => path.join(README_SHOTS, f);

const children = [
  // ───────── Cover ─────────
  p([t("INTERACTUP NEXUS NATIONAL HACKATHON 2026 · ROUND 1", { size: 18, bold: true, color: MUTED })], { spacing: { after: 60 } }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [t("InteractUp, reimagined")] }),
  p([t("One community, four doors", { size: 32, color: DOOR.student, bold: true })], { spacing: { after: 60 } }),
  p([t("Team InnoVerse · Manas Girdhar (solo)", { color: MUTED })], { spacing: { after: 200 } }),
  centre([img(desk("home.png"), 600, 356, "Home page of the redesign: four doors and a live one-programme demo")], 160),

  table([2.2, 6], [
    ["Live website", [link(LIVE, LIVE)]],
    ["Walkthrough video (3 min)", [link(VIDEO, VIDEO)]],
    ["Source code (public)", [link(REPO, REPO)]],
    ["Google Drive folder", [DRIVE ? link(DRIVE, DRIVE) : todo("ADD: Google Drive folder link, shared as Anyone with the link")]],
    ["Try this first (30 s)", [link("Immersion, Student view", TRY), t(" → Send to your professor → open the link on another phone")]],
  ], { header: false }),
  p(""),
  callout([
    t("A concept redesign, not the official site. ", { bold: true }),
    t("Every sign-up, proposal and enquiry goes to InteractUp's own forms and WhatsApp. The site stores no visitor data, and every page is marked noindex so it is never mistaken for interactup.in in search."),
  ], DOOR.club),

  // ───────── 1. Summary ─────────
  h1("1. The 60-second summary", { pageBreakBefore: true }),
  stats([
    ["4 doors", "Student, College, Brand, Club: one programme, four next steps", DOOR.student],
    ["44 + 81", "unit and end-to-end tests passing", DOOR.college],
    ["0", "serious or critical accessibility issues (axe)", DOOR.brand],
    ["4 of 4", "pilot tasks completed on the new site (old site: 0 of 2)", DOOR.club],
  ]),
  p(""),
  bullet([t("The problem: ", { bold: true }), t("interactup.in tells everyone to “Apply”. A student who loves the University Immersion Programme can't join it alone, because colleges book it, and has no easy way to take it to a professor. Brands and clubs get one WhatsApp number and no idea what to propose.")]),
  bullet([t("The idea: ", { bold: true }), t("one community, four doors. The same programme is explained for whoever is asking, with the same facts and a different next step.")]),
  bullet([t("The key journey: ", { bold: true }), t("a student sends their professor a faculty link. It opens on the College view with an example cost, a live estimator and a one-page brief for the HOD, and ends on InteractUp's own proposal form.")]),
  bullet([t("Honest by design: ", { bold: true }), t("every fact has a source, “free” is shown only where InteractUp confirms it, and the build stops if a fact is missing. Nothing is invented.")]),
  bullet([t("Tested with people: ", { bold: true }), t("a pilot with 4 people on their own phones. Six problems were found and fixed before submission.")]),

  h2("The key journey"),
  centre([img(path.join(shotsDir, "journey.png"), 640, 160, "Key journey: student's phone, the faculty link, the professor's College view, the estimator, then the brief and the official proposal form")], 160),
  gallery([
    [phone("home.png"), "Home: pick a door"],
    [phone("share.png"), "Student: send it to your professor"],
    [phone("college.png"), "College: example cost up front"],
    [phone("finder.png"), "Finder: reasons for every result"],
  ], 118, 239),

  // ───────── 2. Problem ─────────
  h1("2. What we found on interactup.in", { pageBreakBefore: true }),
  p("We read interactup.in, its circle finder and the Immersion page on 7 December 2026. The site has strong parts: a 3-question finder, a college Immersion page with a proposal form, and official forms for every initiative. What it lacks is a way for each kind of visitor to find their own next step."),
  table([3, 3.2, 3], [
    ["On interactup.in today", "In this redesign", "Why it matters"],
    ["Almost every button says “Apply” or “Open form”", "Four views of the same programme", "The brief asks for students, colleges, brands and communities"],
    ["The finder lists results without saying why", "Every result gives its reasons and its fee source", "People trust a recommendation they can check"],
    ["Colleges must find immersion.html on their own", "Students send a faculty link that opens the College view", "Students discover the programme; colleges book it"],
    ["Partnership queries go to one WhatsApp number", "Brands and clubs get a drafted, specific proposal", "A concrete message gets a faster, better reply"],
    ["Competitions show no dates or status", "A status only from a real date; event date and deadline kept apart", "No false urgency, no stale countdowns"],
  ]),

  // ───────── 3. Idea ─────────
  h1("3. The idea: one community, four doors"),
  p([t("A visitor answers "), t("“What brings you here?”", { bold: true }), t(" (optional). The programme page keeps its title and layout while the details and the next step change:")]),
  table([1.3, 3, 3.6], [
    ["Door", "Sees first", "Next step"],
    ["Student", "What you will do, fee, schedule", "Apply on the official form; for programmes only colleges can book, Send to your professor"],
    ["College", "Example cost, duration, group size, rate, live estimate", "One-page brief for the HOD, then InteractUp's Request proposal form"],
    ["Brand", "Who takes part, formats", "A drafted enquiry in three steps: name and contribution, check, copy or open in WhatsApp"],
    ["Club", "Next confirmed dates, or an honest empty state", "Attend an event, or Propose a collaboration (two separate actions)"],
  ], { fills: [[], [SOFT_DOOR(DOOR.student)], [SOFT_DOOR(DOOR.college)], [SOFT_DOOR(DOOR.brand)], [SOFT_DOOR(DOOR.club)]] }),
  p(""),
  p("A door in a shared link always wins (?door=college), then the visitor's saved choice, then a neutral view. Browser Back returns to the previous view."),

  // ───────── 4. Features ─────────
  h1("4. Features", { pageBreakBefore: true }),
  h2("For every visitor"),
  bullet([t("Find your circle: ", { bold: true }), t("asks only the questions that change the answer. It shows 0, 1 or 2 results, each with its reasons and fee source. When nothing fits it says so, for example “No confirmed free option matches… We found 1 paid option…”, instead of passing off a paid option as free.")]),
  bullet([t("All 12 programmes, ", { bold: true }), t("with fee and schedule tags on every card (a solid green “Free (confirmed)” tag) and filters for cost, who joins, how often and goal.")]),
  bullet([t("Shortlist and compare: ", { bold: true }), t("save programmes without a login, send the whole shortlist as one link, and compare any two side by side. Anything InteractUp hasn't published says “Not published”.")]),
  bullet([t("Events: ", { bold: true }), t("a month calendar with only confirmed dates. A status appears only when there is a real date, and “Add to calendar” only for a confirmed time.")]),
  bullet([t("हिंदी and Midnight: ", { bold: true }), t("one tap switches the site's own words to Hindi, and a dark Midnight theme passes the same accessibility checks.")]),
  h2("For students and colleges"),
  bullet([t("Send to your professor: ", { bold: true }), t("a card at the top of the Student view sends a decision-ready summary: “2–7 days in New Delhi, groups of 20+ students, from ₹3,000 per student per day. For example, 30 students × 3 days × ₹3,000 = ₹2,70,000”, followed by the link. A tilting phone shows exactly what the professor will receive.")]),
  bullet([t("College view: ", { bold: true }), t("opens with an example cost, then a live estimator that shows its working and says that groups start at 20 students.")]),
  bullet([t("Proposal brief: ", { bold: true }), t("a one-page A4 brief with the chosen numbers, ready to save as PDF for the HOD or IQAC, and clearly marked as not an official InteractUp document.")]),
  h2("For brands and clubs"),
  bullet([t("Drafts in three steps: ", { bold: true }), t("the message always names a programme, a contribution and a request. Copy and WhatsApp stay disabled until a real name is entered, and the site never says a message was sent. Clubs get a hint for low budgets: offer a venue, volunteers or an audience.")]),
  p(""),
  gallery([[desk("brief.png"), "Proposal brief for the HOD"], [desk("compare.png"), "Compare: “Not published”, not guesses"]], 300, 178),
  gallery([[desk("calendar.png"), "Events: status only from a real date"], [desk("midnight-hindi.png"), "हिंदी and the Midnight theme"]], 300, 178),

  // ───────── 5. Trust ─────────
  h1("5. Why it can be trusted", { pageBreakBefore: true }),
  bullet([t("Every fact has a source. ", { bold: true }), t("Each programme records where its facts came from and when they were last checked. A fee stays “not confirmed” until a source says otherwise.")]),
  bullet([t("Each fact is stored once. ", { bold: true }), t("The College view, the share summary, the finder, the estimator, the brief and compare all read the same record.")]),
  bullet([t("The build stops on a mistake. ", { bold: true }), t("If a record has no source, misses an action for any door, or gives a college-only programme an Apply button, the site doesn't go live. The message says exactly what to fix:")]),
  new Paragraph({
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "1D1B24" },
    spacing: { before: 60, after: 160 },
    children: [
      new TextRun({ text: "content/programmes.json has 1 problem(s):", font: "Consolas", size: 18, color: "FFD7DA" }),
      new TextRun({ text: "  • item 1 (\"immersion\"), field \"fee.source\": missing (this field is required)", font: "Consolas", size: 18, color: "FFD7DA", break: 1 }),
    ],
  }),
  bullet([t("No code needed to keep it current. ", { bold: true }), t("Programmes and events live in two files (content/programmes.json, content/events.json). InteractUp's team edits them on GitHub, and docs/EDITING.md explains every field.")]),
  bullet([t("Nothing is invented, nothing is sent. ", { bold: true }), t("No testimonials, logos, member counts or dates were made up. Drafts are sent only by the visitor, from their own WhatsApp or email.")]),

  // ───────── 6. Quality ─────────
  h1("6. Measured quality"),
  table([5, 3], [
    ["Check", "Result"],
    ["Unit tests: content rules, door rules, estimator, drafts, event status, calendar, Hindi, finder (including all 144 answer combinations)", "44 passing"],
    ["End-to-end tests on a 375 px phone and on desktop: the share journey, door rules, finder, events, brief, shortlist, compare, Hindi, Midnight, every page", "81 passing (1 phone-only test skipped on desktop)"],
    ["Accessibility scan (axe, WCAG 2.1 A and AA) on every page, light and Midnight", "0 serious or critical issues"],
    ["Lighthouse on the live site, mobile: Performance / Accessibility / Best Practices", "92–97 / 100 / 100 (desktop 100s)"],
    ["Real phones: faculty link sent over WhatsApp between two phones", "Opened on the College view"],
  ]),
  small("Lighthouse SEO reads 63 only because every page is deliberately noindex."),

  // ───────── 7. Pilot ─────────
  h1("7. Pilot with real people", { pageBreakBefore: true }),
  p([t("8 December 2026. ", { bold: true }), t("4 people (3 students, 1 teacher), each on their own phone, with no help. Student 2 did two tasks on the old site first, for comparison. Every draft task stopped before Copy or WhatsApp, so no test message reached InteractUp's team. No names or contact details were recorded.")]),
  table([3.6, 1.3, 1.6, 3.4], [
    ["Task", "Old site", "New site", "What we heard"],
    ["Find something free and weekly to speak with confidence", "Gave up (65 s)", "Done: 22 s, 27 s", "Old: “Sab mix lag raha hai.” New: wanted Free and Weekly clearer at a glance"],
    ["As a college club, propose a collaboration", "Partly (58 s)", "Done: 31 s", "Old: “Club collab ka angle saaf nahi hai.” New: asked about low budgets"],
    ["As a brand, find how to get involved", "—", "Done: 29 s", "Wanted the steps and next step in one place"],
    ["Student sends the professor what they need; professor finds the cost for 30 students × 3 days", "—", "Partly: 34 s and 52 s", "Student copied the page URL instead of the faculty link; the teacher paused on “cohort”"],
  ]),
  p(""),
  callout([
    t("What we learned: ", { bold: true }),
    t("the open tasks worked, but the most important journey didn't. The share action sat below the programme details, so the student never reached it. The page URL they copied by hand opened the Student view, so the teacher most likely never saw the College view and its estimate. This last point is our interpretation of the notes."),
  ], DOOR.brand),
  h2("What we changed (all 81 end-to-end tests pass after the changes)"),
  table([3.4, 4.6], [
    ["What we saw", "What we changed"],
    ["The student missed Share with faculty", "A “Like it? Send it to your professor” card at the top of the Student view"],
    ["The student wanted a short summary, not a whole page", "The shared message is a summary: duration, group size, rate and 30 × 3 days = ₹2,70,000"],
    ["The teacher scrolled twice for the 30 × 3 cost", "The College view opens with an “Example cost” card"],
    ["“Cohort” slowed the teacher down", "Plain words on screen: “group”, “Groups start at 20 students”"],
    ["Free and Weekly weren't clear at a glance", "Fee and schedule tags on every card, a solid green Free tag, a How often filter"],
    ["A club asked about low budgets; a brand wanted the steps in one place", "Three numbered steps on both drafts, and a low-budget hint for clubs"],
  ]),
  p(""),
  p([t("Earlier finding (7 Dec): ", { bold: true }), t("a test enquiry from the Brand door reached InteractUp's real team as “on behalf of our brand”, because the draft filled in a placeholder when the name was empty. The draft now never invents a sender, Copy and WhatsApp stay disabled until a real name is entered, and the form says the message goes to the real team.")]),
  small("Limits: 4 people is a small sample, and the fixes have not yet been re-tested with people. Next step: re-run the two-phone journey with a new student and teacher. Full notes: docs/PILOT.md."),

  // ───────── 8. Design and build ─────────
  h1("8. Design and build", { pageBreakBefore: true }),
  h2("Design decisions"),
  bullet("Keeps InteractUp's own identity: cream, black ink, hard shadows, bold type (Space Grotesk for display, Inter for text)."),
  bullet("Each door colour is paired with a text colour that passes contrast (for example ink on orange 7.68:1). Orange and red are never used for small text on cream."),
  bullet("Motion explains a change and nothing else: doors swing open, the door indicator slides, and the details morph in place. All of it switches off with reduced motion."),
  bullet("No carousels, flip cards or counting numbers: the essential text is always visible, on a 375 px phone first."),
  h2("How it is built"),
  p("Next.js 15 (App Router, TypeScript strict), React 19, Tailwind CSS v4 and zod, hosted on Vercel, with self-hosted fonts. There is no backend and no database: the content files are checked against a schema at build time, so wrong content can't reach the live site. Tests use Vitest, and Playwright with axe-core on a phone and a desktop viewport."),
  h2("If InteractUp adopts it"),
  p("Point the domain at the project, remove the noindex setting and the concept notice in the footer, and connect the GitHub repository to Vercel. From then on, editing content/programmes.json on GitHub updates the site in about a minute."),

  // ───────── 9. Tools ─────────
  h1("9. Tools and AI disclosure"),
  table([2.4, 5.6], [
    ["Tool", "What it did"],
    ["Claude (Anthropic), via Claude Code", "Wrote most of the code, tests and documentation drafts under the author's direction, collected and checked facts on interactup.in, and assembled the walkthrough video from the author's own voice recording. The author chose the concept, made every decision and reviewed the results."],
    ["ChatGPT (OpenAI)", "Reviewed the concept document in three rounds; the reviews led to the v2, v3 and v3.1 changes."],
    ["Next.js, React, Tailwind CSS, zod", "Framework, styling and content validation"],
    ["Vitest, Playwright, axe-core, Lighthouse", "Unit tests, end-to-end tests, accessibility and performance checks"],
    ["Vercel, GitHub", "Hosting and source code"],
    ["faster-whisper, ffmpeg", "Checking the voice-over against the script, and editing the video"],
    ["Fontsource (Space Grotesk, Inter)", "Self-hosted fonts"],
  ]),
  p(""),
  p([t("Sources: ", { bold: true }), t("interactup.in, its circle finder (every result card) and interactup.in/immersion.html, read on 7 December 2026. No testimonials, logos, numbers or dates were invented. InteractUp's name and programmes belong to InteractUp; this project is not affiliated with or endorsed by InteractUp.")]),
];

function SOFT_DOOR(hex) {
  // A light tint of a door colour for the first cell of its row.
  const n = parseInt(hex, 16), mix = (c) => Math.round(c + (255 - c) * 0.82);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix).map((c) => c.toString(16).padStart(2, "0")).join("").toUpperCase();
}

const doc = new Document({
  creator: "Manas Girdhar",
  title: "InteractUp, reimagined: Round 1 submission",
  description: "Team InnoVerse, InteractUp Nexus National Hackathon 2026",
  styles: {
    default: { document: { run: { font: FONT, size: 21, color: INK } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 64, bold: true }, paragraph: { spacing: { before: 0, after: 40 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 32, bold: true }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }] },
  sections: [
    {
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } }, titlePage: true },
      headers: {
        default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t("InteractUp, reimagined · Team InnoVerse · Round 1", { size: 16, color: MUTED })] })] }),
        first: new Header({ children: [new Paragraph({ children: [] })] }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [t("Concept redesign, not the official InteractUp site · page ", { size: 16, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTED })] })],
        }),
        first: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [t("Concept redesign, not the official InteractUp site", { size: 16, color: MUTED })] })] }),
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(outFile, b); console.log("written", outFile); });
