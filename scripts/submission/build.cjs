const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, ImageRun, ExternalHyperlink, LevelFormat, BorderStyle, Footer, PageNumber,
} = require("docx");

const [, , shotsDir, outFile, liveUrl] = process.argv;
const LIVE = liveUrl || "https://interactup-reimagined-six.vercel.app";
const FONT = "Arial";
const INK = "121212";
const MUTED = "5B544B";

const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const todo = (text) => new TextRun({ text: `[${text}]`, font: FONT, bold: true, highlight: "yellow" });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [t(children)], spacing: { after: 120 }, ...o });
const h1 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_1 });
const h2 = (text) => new Paragraph({ text, heading: HeadingLevel.HEADING_2 });
const bullet = (children) => new Paragraph({ children: Array.isArray(children) ? children : [t(children)], numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 } });
const link = (text, url) => new ExternalHyperlink({ link: url, children: [t(text, { style: "Hyperlink" })] });

const W = 9638; // A4 text width at 2 cm margins (DXA)
function table(cols, rows, { header = true } = {}) {
  const total = cols.reduce((a, b) => a + b, 0);
  const widths = cols.map((c) => Math.round((c / total) * W));
  widths[widths.length - 1] += W - widths.reduce((a, b) => a + b, 0);
  const border = { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB" };
  const borders = { top: border, bottom: border, left: border, right: border };
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) =>
      new TableRow({
        tableHeader: header && ri === 0,
        children: r.map((cell, ci) =>
          new TableCell({
            width: { size: widths[ci], type: WidthType.DXA },
            borders,
            shading: header && ri === 0 ? { type: ShadingType.CLEAR, color: "auto", fill: "FFF3DF" } : undefined,
            margins: { top: 80, bottom: 80, left: 100, right: 100 },
            children: [new Paragraph({ children: typeof cell === "string" ? [t(cell, { bold: header && ri === 0, size: 20 })] : cell })],
          }),
        ),
      }),
    ),
  });
}

function shotRow(items) {
  const w = Math.floor(W / items.length);
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: items.map(() => w),
    borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
    rows: [
      new TableRow({
        children: items.map(([file, caption]) =>
          new TableCell({
            width: { size: w, type: WidthType.DXA },
            borders: { top: none, bottom: none, left: none, right: none },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(shotsDir, file)), transformation: { width: 150, height: 304 }, altText: { title: caption, description: caption, name: file } })],
              }),
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [t(caption, { size: 17, color: MUTED })] }),
            ],
          }),
        ),
      }),
    ],
  });
}

const children = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [t("InteractUp, reimagined")] }),
  p([t("One community, four doors", { size: 28, color: MUTED })]),
  p([t("InteractUp Nexus National Hackathon 2026 · Round 1 · ", { color: MUTED }), t("Manas Girdhar", { color: MUTED })]),

  table([2, 7], [
    ["Live website", [link(LIVE, LIVE)]],
    ["Source code", [link("https://github.com/MG782469/interactup-reimagined", "https://github.com/MG782469/interactup-reimagined")]],
    ["Walkthrough video (3 min, with voice)", [link("https://youtu.be/o5LsOEAMX0c", "https://youtu.be/o5LsOEAMX0c")]],
  ], { header: false }),
  p(""),
  new Paragraph({
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "FFF3DF" },
    border: { left: { style: BorderStyle.SINGLE, size: 24, color: "6D4AFF", space: 8 } },
    spacing: { after: 200 },
    children: [
      t("Try this first: ", { bold: true }),
      t("open the University Immersion Programme as a Student, tap "),
      t("Copy faculty link", { bold: true }),
      t(", open that link in another browser or phone, and see the College view with the cost basis, a cost estimate and InteractUp's official proposal page. "),
      link("Start here", `${LIVE}/programmes/immersion?door=student`),
    ],
  }),
  p("This is a concept redesign, not the official InteractUp website. Every sign-up, proposal and enquiry goes to InteractUp's own forms and WhatsApp, and the site stores no visitor data."),

  shotRow([
    ["home.png", "Home: pick a door, or try one programme four ways"],
    ["share.png", "Student: the faculty link, as the professor will receive it"],
    ["college.png", "College: what it takes, and a cost estimate"],
  ]),

  h1("1. The idea"),
  p("InteractUp already has strong parts: a 3-question finder, a college Immersion page with a proposal form, and official forms for every initiative. What the site lacks is a way for each kind of visitor to find their own next step. A student who loves the Immersion programme cannot join it alone, and has no easy way to bring it to a professor. A brand or a club has one WhatsApp number and no idea what to propose."),
  p([t("So the same programme is explained for whoever is asking. A visitor answers ", {}), t("“What brings you here?”", { bold: true }), t(" (optional), and the programme page keeps its title and layout while the details and the next step change:")]),
  table([1.3, 3, 3.4], [
    ["Door", "Sees first", "Next step"],
    ["Student", "What you will do, fee, schedule", "Apply on the official form; for programmes only colleges can book, Share with faculty"],
    ["College", "Duration, group size, cost basis, live estimate", "View official programme (its Request proposal form)"],
    ["Brand", "Who takes part, formats", "A drafted enquiry: preview, edit, copy, or open in WhatsApp"],
    ["Club", "Next dates, or an honest empty state", "Attend an event, or Propose a collaboration (two separate actions)"],
  ]),
  p(""),
  p("A door in a shared link always wins (?door=college), then the visitor's saved choice, then a neutral view. Browser Back returns to the previous view."),

  h1("2. What we found on the live site, and what we changed"),
  table([3, 3, 3], [
    ["On interactup.in today (7 Dec 2026)", "In this redesign", "Why"],
    ["Buttons are almost all “Apply / Open form”", "Four views of the same programme", "The brief asks for students, colleges, brands and communities"],
    ["The finder lists results without saying why", "Every result gives its reasons and where its fee comes from", "A recommendation people can check is one they trust"],
    ["Colleges must find immersion.html on their own", "Students send a faculty link that opens the College view", "Students discover the programme; colleges book it"],
    ["Partnership queries go to one WhatsApp number", "Brands and clubs get a drafted, specific proposal", "A concrete message gets a faster, better reply"],
    ["Competitions show no dates or status", "Status only from a real date; event date and deadline kept apart", "No false urgency, no stale countdowns"],
  ]),

  h1("3. Features"),
  bullet([t("Find your circle: ", { bold: true }), t("goal-first questions. 0, 1 or 2 results, each with its reasons and fee source. When nothing fits, it says what it left out, for example “No confirmed free option matches… We found 1 paid option and 3 whose fee is not confirmed.” A profile question appears only when it would change the result.")]),
  bullet([t("All 12 programmes ", { bold: true }), t("with filters for cost status (free, paid, not confirmed), who joins, and goal. Fees are marked free or paid only where InteractUp's own finder or pages say so.")]),
  bullet([t("Share with faculty: ", { bold: true }), t("a phone mock-up shows the exact link card the professor will receive. Each programme and door has its own link-preview image.")]),
  bullet([t("Cost estimator: ", { bold: true }), t("shows the calculation (30 students × 3 days × ₹3,000 = ₹2,70,000) from the same stored rate the official estimator uses, and refuses cohorts under 20.")]),
  bullet([t("Brand and club drafts: ", { bold: true }), t("one shared component. The message always names a programme, a contribution and a request. The site never says a message was sent.")]),
  bullet([t("Events: ", { bold: true }), t("a status only when there is a date; a verified closure overrides any countdown; “Add to calendar” only for a confirmed time.")]),
  bullet([t("Phone first: ", { bold: true }), t("a sticky action button shows the one action that matters for the chosen door, and never covers the last item.")]),
  bullet([t("Proposal brief for the HOD: ", { bold: true }), t("one click from the estimator gives a one-page A4 brief with the chosen students and days, ready to save as a PDF and forward.")]),
  bullet([t("Shortlist and compare: ", { bold: true }), t("save programmes without a login, send the whole shortlist as one link, and compare any two side by side. Anything InteractUp has not published says “Not published”.")]),
  bullet([t("Events calendar: ", { bold: true }), t("a month view that shows only confirmed dates, never guesses.")]),
  bullet([t("Hindi and Midnight: ", { bold: true }), t("one tap switches the main pages to Hindi; a dark Midnight theme passes the same accessibility checks as the light one.")]),
  bullet([t("Doors that open: ", { bold: true }), t("3D doors on the home page, a tilting phone preview, and a smooth change between views. All of it switches off with reduced motion.")]),
  shotRow([
    ["finder.png", "Find your circle: reasons and fee source for every result"],
  ]),

  h1("4. Design decisions"),
  bullet("Kept the live site's identity: cream, black ink, hard shadows, bold type (Space Grotesk 700 for display, Inter for text)."),
  bullet("Door colours are paired with the text colour that passes contrast (for example, ink on orange 7.68:1, cream on purple 4.89:1). Orange and red are never used for small text on cream."),
  bullet("Motion explains a change and nothing else: the door indicator slides, the details fade in one after another, and everything is instant with reduced motion."),
  bullet("No flip cards, carousels or counting numbers: the essential text is always visible."),
  bullet("Pages are marked “noindex” so this concept is never mistaken for the official site in search results; link previews still work."),

  h1("5. How it is built"),
  p("Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4, zod, Vercel. All content lives in typed files with one record per programme or event. Each fact is stored once: the College view, the share preview, the finder and the estimator read the same numbers. The build fails if a record has no source, if a programme is missing an action for any door (including both Club actions), or if a programme only colleges can book gives students an Apply button. Programmes and events live in two JSON files (content/programmes.json, content/events.json): InteractUp's team can edit them on GitHub without touching code, and docs/EDITING.md explains how. If an edit breaks a rule, the build stops with a plain message such as “item 1 (immersion), field fee.source: missing (this field is required)”, so a mistake never goes live."),

  h1("6. Measured quality"),
  table([4.5, 3], [
    ["Check", "Result"],
    ["Unit tests: content rules, door rules, estimator, drafts, event status, finder (including all 144 answer combinations)", "44 passing"],
    ["End-to-end tests on a 375 px phone and on desktop: the share journey, door rules, finder, events, every page", "81 passing (1 phone-only test skipped on desktop)"],
    ["Accessibility scan (axe, WCAG 2.1 A and AA) on every page", "0 serious or critical issues"],
    ["Lighthouse on the live site, mobile (desktop 100s): Performance / Accessibility / Best Practices", "92–97 / 100 / 100"],
  ]),
  p([t("Lighthouse SEO reads 63 only because every page is deliberately noindex.", { size: 18, color: MUTED })]),

  h1("7. Pilot with real people"),
  p([t("Method: a student sends the Immersion faculty link from their phone without instructions; a professor opens it cold on another phone. Then 3–5 people do three tasks, half on the old site first. We report what we measured, including misses.")]),
  p([t("First finding (7 Dec): ", { bold: true }), t("a test enquiry from the Brand door reached InteractUp's real team as “on behalf of our brand”, because the draft filled in a placeholder when the name was empty. Fix: the draft never invents a sender, Copy and Open in WhatsApp stay disabled until a real name is entered, and the form says the message goes to the real team. Covered by a unit test and an end-to-end test.")]),
  p([t("Two-phone check (8 Dec): ", { bold: true }), t("the faculty link was sent over WhatsApp from one real phone and opened on another; it opened straight on the College view.")]),
  p([t("Pilot (8 Dec): ", { bold: true }), t("4 people (3 students, 1 teacher) on their own phones, with no help. On the new site, all 4 of the 4 open tasks were completed (22–31 s each). On the old site, 0 of 2 were fully completed: one was given up after 65 s, one was only partly done. The key journey was only partly completed: the student copied the page URL by hand instead of finding Share with faculty, and the teacher stumbled on the word “cohort” and looked for the 30-student, 3-day cost.")]),
  table([3, 4], [
    ["What we saw", "What we changed (all 81 end-to-end tests pass)"],
    ["Student 1 missed Share with faculty and copied the page URL", "A “Send it to your professor” card at the top of the Student view"],
    ["The student wanted a short summary for the professor", "The shared message is a summary: duration, group size, rate, and 30 × 3 days = ₹2,70,000"],
    ["Teacher 1 scrolled twice to find the 30 × 3 cost", "An “Example cost” card opens the College view"],
    ["“Cohort” slowed the teacher down", "Plain words on screen: “group”, “Groups start at 20 students”"],
    ["Free and Weekly weren't clear at a glance", "Fee and schedule tags on every card, a solid green Free tag, a How often filter"],
    ["A club asked about low budgets; a brand wanted the steps in one place", "Three numbered steps on both drafts; a low-budget hint for clubs"],
  ]),
  p([t("Full notes: docs/PILOT.md. Next: re-run the two-phone journey with new people.", { size: 18, color: MUTED })]),

  h1("8. Tools and AI disclosure"),
  table([2.2, 5], [
    ["Tool", "What it did"],
    ["Claude (Anthropic), via Claude Code", "Wrote most of the code, tests and documentation drafts under the author's direction; collected and checked facts on interactup.in. The author chose the concept, made every decision and reviewed the results."],
    ["ChatGPT (OpenAI)", "Reviewed the concept document in three rounds; the reviews led to the v2, v3 and v3.1 changes."],
    ["Next.js, React, Tailwind CSS, zod", "Framework, styling and content validation"],
    ["Vitest, Playwright, axe-core, Lighthouse", "Unit tests, end-to-end tests, accessibility and performance checks"],
    ["Vercel", "Hosting"],
    ["Fontsource (Space Grotesk, Inter)", "Self-hosted fonts"],
  ]),
  p(""),
  p([t("Sources: ", { bold: true }), t("interactup.in, its circle finder (every result card), and interactup.in/immersion.html, read on 7 December 2026. No testimonials, logos, numbers or dates were invented.")]),
];

const doc = new Document({
  creator: "Manas Girdhar",
  title: "InteractUp, reimagined: Round 1 submission",
  styles: {
    default: { document: { run: { font: FONT, size: 21, color: INK } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 52, bold: true }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true }, paragraph: { spacing: { before: 320, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }] },
  sections: [
    {
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: {
        default: new Footer({
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [t("InteractUp, reimagined · concept redesign, not the official site · page ", { size: 16, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: MUTED })] })],
        }),
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((b) => { fs.writeFileSync(outFile, b); console.log("written", outFile); });
