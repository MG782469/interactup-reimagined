// Records the walkthrough scenes from the live site, each timed to its voice line.
// Usage: node scripts/video/record2.cjs <outDir> <durations.json> [only=sceneName,...]
// A scene loads its page first (not filmed), then runs its actions on a clock that starts at
// t0 and ends at the voice line's length. compose2.py keeps exactly that window.
// The professor's phone is a fresh browser with nothing saved: the two-phone check runs here too.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const [OUT, DUR, ONLY] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(DUR, "utf8"));
const only = ONLY ? ONLY.replace(/^only=/, "").split(",") : null;
const B = "https://interactup-reimagined-six.vercel.app";
const DESKTOP = { width: 1280, height: 720 };
const PHONE = { width: 375, height: 812 };
const check = (ok, what) => {
  if (!ok) throw new Error("CHECK FAILED: " + what);
  console.log("  ✓", what);
};

const POINTER = `addEventListener('DOMContentLoaded', () => {
  const d = document.createElement('div'); d.id = '__ptr';
  d.style.cssText = 'position:fixed;z-index:2147483647;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;' +
    'background:rgba(239,77,90,.5);border:2px solid #121212;pointer-events:none;left:-40px;top:-40px;' +
    'transition:left .55s cubic-bezier(.2,.8,.2,1),top .55s cubic-bezier(.2,.8,.2,1),transform .15s';
  document.body.appendChild(d);
});`;

const timing = {};

async function scene(browser, name, seconds, viewport, fn, opts = {}) {
  if (only && !only.includes(name)) return;
  const dir = path.join(OUT, "raw", name);
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport, recordVideo: { dir, size: viewport }, permissions: ["clipboard-read", "clipboard-write"], ...opts });
  await ctx.addInitScript(POINTER);
  const page = await ctx.newPage();
  const clip = { t0: 0, start: Date.now() };
  // fn loads its page, then calls go() to start the clock; until(t) waits until t seconds after t0.
  const go = () => { clip.t0 = (Date.now() - clip.start) / 1000; };
  const until = async (t) => {
    const left = clip.t0 + t - (Date.now() - clip.start) / 1000;
    if (left > 0) await page.waitForTimeout(left * 1000);
  };
  console.log(`scene ${name} (${seconds}s)`);
  await fn(page, { go, until, ctx });
  await until(seconds + 0.15);
  const end = (Date.now() - clip.start) / 1000;
  await ctx.close();
  const file = fs.readdirSync(dir).find((f) => f.endsWith(".webm"));
  fs.renameSync(path.join(dir, file), path.join(OUT, `${name}.webm`));
  timing[name] = { from: +clip.t0.toFixed(2), to: +(clip.t0 + seconds).toFixed(2), filmedUntil: +end.toFixed(2) };
  console.log(`  late by ${(end - clip.t0 - seconds - 0.15).toFixed(2)}s`);
}

const wait = (page, s) => page.waitForTimeout(s * 1000);
async function point(page, loc, after = 0.6) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await page.evaluate(([x, y]) => { const d = document.getElementById("__ptr"); if (d) { d.style.left = x + "px"; d.style.top = y + "px"; } }, [b.x + b.width / 2, b.y + b.height / 2]);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await wait(page, after);
}
async function tap(page, loc) {
  await point(page, loc, 0.55);
  await page.evaluate(() => { const d = document.getElementById("__ptr"); if (d) d.style.transform = "scale(.7)"; });
  await loc.click();
  await page.evaluate(() => { const d = document.getElementById("__ptr"); if (d) d.style.transform = ""; });
}
async function smoothTo(page, loc, offset = 80) {
  const y = await loc.evaluate((el, o) => el.getBoundingClientRect().top + window.scrollY - o, offset);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
  await wait(page, 0.9);
}
async function glide(page, by, seconds) {
  const steps = Math.round(seconds * 25);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, by / steps); await wait(page, 0.04); }
}
const hideBar = (page) => page.addStyleTag({ content: "div.fixed.bottom-0{display:none!important}" });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  // Warm the CDN so filmed page loads are instant.
  for (const p of ["/", "/circle", "/programmes", "/events", "/shortlist", "/compare", "/programmes/immersion?door=college", "/programmes/immersion/brief?students=40&days=3"]) await fetch(B + p).catch(() => {});

  // 1a. InteractUp today: home
  await scene(browser, "01a-official-home", 6.5, DESKTOP, async (page, { go, until }) => {
    await page.goto("https://www.interactup.in/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await wait(page, 6);
    go();
    await until(1.2);
    await glide(page, 700, 3.2);
  });
  // 1b. InteractUp today: Immersion
  await scene(browser, "01b-official-immersion", D["1"] - 6.5, DESKTOP, async (page, { go, until }) => {
    await page.goto("https://www.interactup.in/immersion.html", { waitUntil: "domcontentloaded", timeout: 90000 });
    await wait(page, 6);
    go();
    await until(2.5);
    await glide(page, 600, 3.5);
    await until(8);
    await glide(page, -600, 2);
  });

  // 2. One community, four doors
  await scene(browser, "02-home", D["2"], DESKTOP, async (page, { go, until }) => {
    await page.goto(B + "/", { waitUntil: "networkidle" });
    await page.mouse.move(5, 5);
    await page.goto(B + "/", { waitUntil: "commit" });
    go();
    await page.waitForLoadState("networkidle");
    await until(3.2);
    const doors = page.getByRole("region", { name: /What brings you here/ }).getByRole("listitem").getByRole("link");
    check((await doors.count()) === 4, "four doors on the home page");
    for (let i = 0; i < 4; i++) { await doors.nth(i).hover(); await point(page, doors.nth(i), 0.9); }
    await page.mouse.move(640, 5, { steps: 6 });
    const demo = page.getByRole("region", { name: "Try it: one programme, four doors" });
    await until(13.8);
    await point(page, demo.getByRole("radio", { name: "Student", exact: true }), 0.3);
    await until(15.2);
    await tap(page, demo.getByRole("radio", { name: "College", exact: true }));
  });

  // 3. Student's phone
  let facultyLink = "";
  await scene(browser, "03-student", D["3"], PHONE, async (page, { go, until }) => {
    await page.goto(B + "/programmes/immersion?door=student", { waitUntil: "networkidle" });
    await hideBar(page);
    await wait(page, 1);
    go();
    check((await page.getByRole("link", { name: /^Apply/ }).count()) === 0, "no Apply button for a cohort programme");
    await until(3.2);
    await smoothTo(page, page.locator("#share"), 8);
    const phone = page.locator("#share figure");
    await until(6.5);
    const b = await phone.boundingBox();
    // Sweep the pointer across the phone so it tilts in 3D.
    for (const [fx, fy] of [[0.2, 0.25], [0.85, 0.3], [0.8, 0.8], [0.25, 0.75], [0.5, 0.5]]) {
      await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy, { steps: 14 });
      await page.evaluate(([x, y]) => { const d = document.getElementById("__ptr"); if (d) { d.style.left = x + "px"; d.style.top = y + "px"; } }, [b.x + b.width * fx, b.y + b.height * fy]);
      await wait(page, 0.35);
    }
    await until(11.3);
    await tap(page, page.getByRole("button", { name: "Copy faculty link" }));
    facultyLink = await page.getByRole("textbox", { name: "Faculty link" }).inputValue();
    check(/\?door=college$/.test(facultyLink), "copied link opens the College view");
  });

  // 4. Professor's phone: a fresh browser that only has the link
  await scene(browser, "04-professor", D["4"], PHONE, async (page, { go, until, ctx }) => {
    check((await ctx.storageState()).origins.length === 0, "professor's phone has nothing saved");
    await page.goto("about:blank");
    go();
    await page.goto(facultyLink || B + "/programmes/immersion?door=college", { waitUntil: "networkidle" });
    await hideBar(page);
    check((await page.getByRole("radio", { name: "College", exact: true }).getAttribute("aria-checked")) === "true", "lands on the College view");
    await until(5.5);
    await smoothTo(page, page.getByText("Estimate cost", { exact: true }), 150);
    const s = page.getByLabel("Students", { exact: true });
    await until(7.4);
    await point(page, s, 0.3);
    await s.fill("");
    await s.pressSequentially("40", { delay: 220 });
    check(await page.getByText("40 students × 3 days × ₹3,000 = ₹3,60,000").isVisible(), "40 × 3 days = ₹3,60,000");
    await until(11.9);
    await s.fill("");
    await s.pressSequentially("10", { delay: 220 });
    check(await page.getByText("Cohorts start at 20 students.").isVisible(), "10 shows the minimum");
  });

  // 5. Proposal brief for the HOD
  await scene(browser, "05-brief", D["5"], DESKTOP, async (page, { go, until }) => {
    await page.goto(B + "/programmes/immersion?door=college", { waitUntil: "networkidle" });
    const s = page.getByLabel("Students", { exact: true });
    await s.fill("40");
    const link = page.getByRole("link", { name: /Proposal brief for your HOD/ });
    await smoothTo(page, page.getByText("Estimate cost", { exact: true }), 60);
    await wait(page, 0.5);
    go();
    await until(0.8);
    await tap(page, link);
    await page.waitForLoadState("networkidle");
    check(await page.getByText("40 students × 3 days × ₹3,000 = ₹3,60,000").isVisible(), "brief carries the chosen numbers");
    await until(3.6);
    await glide(page, 420, 3);
    await until(D["5"] - 2.4);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await wait(page, 0.8);
    await point(page, page.getByRole("button", { name: "Save as PDF" }), 0.2);
  });

  // 6. Finder: reasons, then an honest zero
  await scene(browser, "06-finder", D["6"], PHONE, async (page, { go, until }) => {
    await page.goto(B + "/circle", { waitUntil: "networkidle" });
    go();
    await until(1.6);
    const pick = async (t) => { await tap(page, page.getByText(t, { exact: true })); await wait(page, 0.25); };
    for (const t of ["Speak with confidence", "I'll join myself", "Weekly", "Free only"]) await pick(t);
    await smoothTo(page, page.getByRole("heading", { name: /Your best fit|equally good/ }), 12);
    await until(8.0);
    await glide(page, 330, 2.4);
    await until(10.8);
    await tap(page, page.getByRole("button", { name: "Edit answers" }).first());
    await wait(page, 0.9);
    await pick("Grow my career profile");
    await pick("I'll join myself");
    if (await page.getByText("Which describes you?").isVisible()) await pick("Student (not MBA or CA)");
    if (await page.getByText("How often can you show up?").isVisible()) await pick("Doesn't matter");
    await pick("Free only");
    await smoothTo(page, page.getByRole("heading", { name: "No match, honestly" }), 12);
    check(await page.getByText(/^No confirmed free option matches/).isVisible(), "honest zero for career + free");
  });

  // 7. Shortlist and compare
  await scene(browser, "07-shortlist", D["7"], DESKTOP, async (page, { go, until }) => {
    await page.goto(B + "/programmes", { waitUntil: "networkidle" });
    go();
    await until(0.8);
    await tap(page, page.getByRole("button", { name: "Save University Immersion Programme to your shortlist" }));
    await wait(page, 0.4);
    await tap(page, page.getByRole("button", { name: "Save Connect Circle to your shortlist" }));
    await until(3.6);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await wait(page, 0.6);
    await tap(page, page.getByRole("link", { name: /Shortlist/ }).first());
    await page.waitForLoadState("networkidle");
    await until(6.2);
    await point(page, page.getByRole("button", { name: "Copy shortlist link" }), 0.8);
    await until(8.4);
    const boxes = page.getByRole("checkbox", { name: "Compare" });
    await tap(page, boxes.nth(0));
    await tap(page, boxes.nth(1));
    await tap(page, page.getByRole("link", { name: "Compare the two →" }));
    await page.waitForLoadState("networkidle");
    await until(10.6);
    await glide(page, 380, 2.6);
    await point(page, page.getByRole("row", { name: /Duration/ }).getByText("Not published"), 0.2);
  });

  // 8. Brand drafts an enquiry; club picks Attend or Propose. Nothing is sent.
  await scene(browser, "08-brand-club", D["8"], PHONE, async (page, { go, until }) => {
    await page.goto(B + "/programmes/immersion?door=brand#draft", { waitUntil: "networkidle" });
    await hideBar(page);
    const draft = page.locator("#draft");
    await smoothTo(page, draft, 6);
    go();
    await until(0.8);
    const name = draft.getByRole("textbox").first();
    await point(page, name, 0.2);
    await name.pressSequentially("Demo Studio", { delay: 80 });
    await until(3.6);
    await tap(page, draft.getByRole("radio").first());
    await until(5.6);
    await smoothTo(page, draft.getByText("Preview (you can edit it)"), 12);
    await until(8.2);
    await point(page, draft.getByRole("button", { name: "Copy message" }), 0.3);
    check(await draft.getByRole("button", { name: "Copy message" }).isEnabled(), "complete draft can be copied; nothing is sent");
    await until(10.4);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await wait(page, 0.8);
    await tap(page, page.getByRole("radio", { name: "Club", exact: true }));
    await wait(page, 0.6);
    const attend = page.getByRole("button", { name: "Attend an event" });
    await smoothTo(page, attend, 200);
    await until(14.7);
    await tap(page, attend);
    await until(15.9);
    await tap(page, page.getByRole("button", { name: "Propose a collaboration" }));
  });

  // 9. Hindi, Midnight, calendar
  await scene(browser, "09-hindi-dark", D["9"], DESKTOP, async (page, { go, until }) => {
    await page.goto(B + "/", { waitUntil: "networkidle" });
    go();
    await until(1.2);
    await tap(page, page.getByRole("button", { name: /View in Hindi/ }));
    check((await page.locator("html").getAttribute("lang")) === "hi", "Hindi switches on");
    await until(3.6);
    await tap(page, page.getByRole("button", { name: /मिडनाइट|Midnight/ }));
    check((await page.locator("html").getAttribute("data-theme")) === "dark", "Midnight switches on");
    await until(5.6);
    await page.goto(B + "/events", { waitUntil: "networkidle" });
    await smoothTo(page, page.locator("#cal-h"), 30);
  }, { colorScheme: "light" });

  // 10. Trust and close: a local slide, timed to the voice
  await scene(browser, "10-trust", D["10"], DESKTOP, async (page, { go }) => {
    await page.goto("about:blank");
    go();
    await page.goto("file:///" + path.resolve(__dirname, "trust.html").replace(/\\/g, "/"));
  });

  fs.writeFileSync(path.join(OUT, "timing.json"), JSON.stringify(timing, null, 1));
  await browser.close();
  console.log("done");
})().catch((e) => { console.error(e); process.exit(1); });
