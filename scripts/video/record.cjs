// Records the walkthrough video, scene by scene, from the live site.
// Usage: node scripts/video/record.cjs <outDir> [baseUrl]
// Each scene is its own clip (desktop 1280x720 or phone 375x812). compose.py joins them.
// Scene 3 doubles as the two-phone check: the professor's phone is a separate browser
// with nothing saved, and opens only the link the student copied.
const { chromium } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2];
const B = process.argv[3] || "https://interactup-reimagined-six.vercel.app";
const DESKTOP = { width: 1280, height: 720 };
const PHONE = { width: 375, height: 812 };
const log = (...a) => console.log(...a);
const check = (ok, what) => {
  if (!ok) throw new Error("CHECK FAILED: " + what);
  log("  ✓", what);
};

// A visible pointer, since screen recordings do not show the mouse.
const POINTER = `
  addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div');
    d.id = '__ptr';
    d.style.cssText = 'position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;' +
      'background:rgba(239,77,90,.55);border:2px solid #121212;pointer-events:none;left:-40px;top:-40px;' +
      'transition:left .6s ease,top .6s ease,transform .15s';
    document.body.appendChild(d);
  });`;

async function scene(browser, name, viewport, fn) {
  const dir = path.join(OUT, "raw", name);
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport, recordVideo: { dir, size: viewport }, permissions: ["clipboard-read", "clipboard-write"] });
  await ctx.addInitScript(POINTER);
  const page = await ctx.newPage();
  log(`scene ${name}`);
  const t0 = Date.now();
  await fn(page, ctx);
  await ctx.close();
  const file = fs.readdirSync(dir).find((f) => f.endsWith(".webm"));
  fs.renameSync(path.join(dir, file), path.join(OUT, `${name}.webm`));
  log(`  ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

const wait = (page, s) => page.waitForTimeout(s * 1000);

async function point(page, loc) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await page.evaluate(([x, y]) => {
    const d = document.getElementById("__ptr");
    if (d) { d.style.left = x + "px"; d.style.top = y + "px"; }
  }, [b.x + b.width / 2, b.y + b.height / 2]);
  await wait(page, 0.7);
}
async function tap(page, loc, after = 1) {
  await point(page, loc);
  await page.evaluate(() => { const d = document.getElementById("__ptr"); if (d) d.style.transform = "scale(.7)"; });
  await loc.click();
  await page.evaluate(() => { const d = document.getElementById("__ptr"); if (d) d.style.transform = ""; });
  await wait(page, after);
}
async function scrollTo(page, loc, offset = 80) {
  await page.evaluate(([y]) => window.scrollTo({ top: y, behavior: "smooth" }),
    [await loc.evaluate((el, o) => el.getBoundingClientRect().top + window.scrollY - o, offset)]);
  await wait(page, 1.2);
}
async function slowScroll(page, by, seconds) {
  const steps = Math.round(seconds * 20);
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, by / steps); await wait(page, 0.05); }
}
const hidePhoneBar = (page) => page.addStyleTag({ content: "div.fixed.bottom-0{display:none!important}" });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  let facultyLink = "";

  // 1. The problem, on the official site (read only).
  await scene(browser, "01-official", DESKTOP, async (page) => {
    await page.goto("https://www.interactup.in/", { waitUntil: "domcontentloaded" });
    await wait(page, 5);
    await slowScroll(page, 900, 2);
    await page.goto("https://www.interactup.in/immersion.html", { waitUntil: "domcontentloaded" });
    await wait(page, 3);
    await slowScroll(page, 700, 3);
    await wait(page, 2);
  });

  // 2. The idea: four doors on the new home page.
  await scene(browser, "02-home", DESKTOP, async (page) => {
    await page.goto(B + "/", { waitUntil: "networkidle" });
    await wait(page, 2.5);
    const doors = page.getByRole("region", { name: /What brings you here/ }).getByRole("listitem").getByRole("link");
    const n = await doors.count();
    check(n === 4, "home shows four doors");
    for (let i = 0; i < n; i++) { await doors.nth(i).hover(); await point(page, doors.nth(i)); await wait(page, 0.6); }
    await page.mouse.move(5, 5);
    const demo = page.getByRole("region", { name: "Try it: one programme, four doors" });
    await scrollTo(page, demo, 40);
    const radios = demo.getByRole("radiogroup");
    await tap(page, radios.getByRole("radio", { name: "College", exact: true }), 2);
    await tap(page, radios.getByRole("radio", { name: "Student", exact: true }), 1.5);
  });

  // 3. Two phones: the student shares, the professor opens it cold.
  await scene(browser, "03a-student", PHONE, async (page) => {
    await page.goto(B + "/programmes/immersion?door=student", { waitUntil: "networkidle" });
    await hidePhoneBar(page);
    await wait(page, 2);
    check((await page.getByRole("radio", { name: "Student", exact: true }).getAttribute("aria-checked")) === "true", "student opens Immersion in the Student view");
    check((await page.getByRole("link", { name: /^Apply/ }).count()) === 0, "a cohort programme offers no Apply button to a student");
    const share = page.locator("#share");
    await scrollTo(page, share, 10);
    await wait(page, 2);
    await slowScroll(page, 380, 2);
    await wait(page, 1);
    await tap(page, page.getByRole("button", { name: "Copy faculty link" }), 2.5);
    facultyLink = await page.getByRole("textbox", { name: /Faculty link/i }).inputValue();
    check(/\/programmes\/immersion\?door=college/.test(facultyLink), "the copied link opens the College view: " + facultyLink);
    check(/Link copied/.test(await page.getByRole("status").filter({ hasText: "Link copied" }).innerText()), "the student sees 'Link copied'");
  });

  await scene(browser, "03b-professor", PHONE, async (page, ctx) => {
    // Fresh browser: what a professor sees when they tap the WhatsApp link.
    check((await ctx.storageState()).origins.length === 0, "professor's phone has nothing saved");
    const res = await page.goto(facultyLink, { waitUntil: "networkidle" });
    check(res.ok(), "faculty link loads");
    const og = await page.evaluate(() => ({
      title: document.querySelector('meta[property="og:title"]')?.content,
      image: document.querySelector('meta[property="og:image"]')?.content,
    }));
    check(/Faculty view/i.test(og.title || ""), "link preview title is the Faculty view: " + og.title);
    const img = await page.request.get(og.image);
    check(img.ok() && /image\/png/.test(img.headers()["content-type"]), "link preview image loads (" + img.headers()["content-type"] + ")");
    await hidePhoneBar(page);
    check((await page.getByRole("radio", { name: "College", exact: true }).getAttribute("aria-checked")) === "true", "professor lands on the College view");
    await wait(page, 3);
    const est = page.getByRole("region", { name: "Estimate cost" }).or(page.locator("section", { has: page.getByText("Estimate cost", { exact: true }) })).first();
    await scrollTo(page, est, 120);
    await wait(page, 2);
    const students = page.getByLabel("Students", { exact: true });
    check((await students.inputValue()) === "30", "estimator starts at 30 students");
    check(await page.getByText("30 students × 3 days × ₹3,000 = ₹2,70,000").isVisible(), "30 × 3 days shows ₹2,70,000");
    await point(page, students);
    await students.fill("");
    await students.pressSequentially("40", { delay: 250 });
    await wait(page, 2.5);
    check(await page.getByText("40 students × 3 days × ₹3,000 = ₹3,60,000").isVisible(), "40 × 3 days shows ₹3,60,000");
    await students.fill("");
    await students.pressSequentially("10", { delay: 250 });
    await wait(page, 3);
    const msg = await page.locator("[aria-live=polite]").filter({ hasText: /20/ }).first().innerText();
    check(/20/.test(msg), "10 students shows the minimum group message: " + msg.trim());
    await students.fill("");
    await students.pressSequentially("30", { delay: 200 });
    await wait(page, 1.5);
    const official = page.getByRole("link", { name: /View official programme/ });
    await point(page, official);
    check(/interactup\.in\/immersion/.test(await official.getAttribute("href")), "the next step is InteractUp's official Immersion page");
    await wait(page, 2);
  });

  // 4. Finder: reasons, then an honest zero.
  await scene(browser, "04-finder", PHONE, async (page) => {
    await page.goto(B + "/circle", { waitUntil: "networkidle" });
    await wait(page, 1.5);
    for (const t of ["Speak with confidence", "I'll join myself", "Weekly", "Free only"]) await tap(page, page.getByText(t, { exact: true }), 0.8);
    const h = page.getByRole("heading", { name: /Your best fit|equally good/ });
    await scrollTo(page, h, 20);
    await wait(page, 4);
    await slowScroll(page, 300, 2);
    await wait(page, 1.5);
    await tap(page, page.getByRole("button", { name: "Edit answers" }).first(), 1.5);
    await tap(page, page.getByText("Grow my career profile", { exact: true }), 0.8);
    await tap(page, page.getByText("I'll join myself", { exact: true }), 0.8);
    if (await page.getByText("Which describes you?").isVisible()) await tap(page, page.getByText("Student (not MBA or CA)", { exact: true }), 0.8);
    if (await page.getByText("How often can you show up?").isVisible()) await tap(page, page.getByText("Doesn't matter", { exact: true }), 0.8);
    await tap(page, page.getByText("Free only", { exact: true }), 1);
    const zero = page.getByText(/^No confirmed free option matches this combination\./);
    await scrollTo(page, page.getByRole("heading", { name: "No match, honestly" }), 20);
    check(await zero.isVisible(), "career + free only gives the honest zero");
    await wait(page, 4.5);
  });

  // 5. Brand drafts an enquiry; club sees Attend vs Propose. Nothing is sent.
  await scene(browser, "05-brand-club", PHONE, async (page) => {
    await page.goto(B + "/programmes/immersion?door=brand#draft", { waitUntil: "networkidle" });
    await hidePhoneBar(page);
    await wait(page, 1.5);
    const draft = page.locator("#draft");
    await scrollTo(page, draft, 10);
    const name = draft.getByRole("textbox").first();
    await point(page, name);
    await name.pressSequentially("Demo Studio", { delay: 90 });
    await tap(page, draft.getByRole("radio").first(), 1.2);
    await scrollTo(page, draft.getByText("Preview (you can edit it)"), 20);
    await wait(page, 3);
    check(await draft.getByRole("button", { name: "Copy message" }).isEnabled(), "a complete brand draft can be copied (not sent)");
    await point(page, draft.getByRole("button", { name: "Copy message" }));
    await wait(page, 1.5);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await wait(page, 1.2);
    await tap(page, page.getByRole("radio", { name: "Club", exact: true }), 1.5);
    const attend = page.getByRole("button", { name: "Attend an event" });
    await scrollTo(page, attend, 160);
    await tap(page, attend, 2);
    await tap(page, page.getByRole("button", { name: "Propose a collaboration" }), 2.5);
  });

  // 6. Events, then back to the start.
  await scene(browser, "06-close", DESKTOP, async (page) => {
    await page.goto(B + "/events", { waitUntil: "networkidle" });
    await wait(page, 2);
    check(await page.getByRole("heading", { name: "Community challenges" }).isVisible(), "events page says Community challenges");
    await slowScroll(page, 500, 3);
    await wait(page, 2);
    await page.goto(B + "/about", { waitUntil: "networkidle" });
    await wait(page, 2);
    await slowScroll(page, 700, 4);
    await wait(page, 2);
    await page.goto(B + "/", { waitUntil: "networkidle" });
    await wait(page, 5);
  });

  await browser.close();
  log("all scenes recorded");
})().catch((e) => { console.error(e); process.exit(1); });
