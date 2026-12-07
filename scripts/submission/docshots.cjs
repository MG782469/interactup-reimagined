const { chromium } = require("@playwright/test");
const out = process.argv[2], B = process.argv[3] || "https://interactup-reimagined-six.vercel.app";
(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 760 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(B + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: `${out}/home.png` });
  await page.goto(B + "/programmes/immersion?door=student", { waitUntil: "networkidle" });
  // The "Send it to your professor" card added after the pilot.
  await page.getByRole("heading", { name: "Like it? Send it to your professor" }).scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -120));
  await page.addStyleTag({ content: "div.fixed.bottom-0{display:none!important}" });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/share.png` });
  await page.goto(B + "/programmes/immersion?door=college", { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "div.fixed.bottom-0{display:none!important}" });
  await page.getByText("Example cost").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -140));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/college.png` });
  await page.goto(B + "/circle", { waitUntil: "networkidle" });
  for (const t of ["Speak with confidence", "I'll join myself", "Weekly", "Free only"]) await page.getByText(t, { exact: true }).click();
  await page.getByRole("heading", { name: "Your best fit, and one more" }).scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -10));
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/finder.png` });
  await browser.close();
})();
