// Desktop screenshots of the live site for the README.
// Usage: node scripts/submission/readme-shots.cjs docs/readme [baseUrl]
const { chromium } = require("@playwright/test");
const out = process.argv[2];
const B = process.argv[3] || "https://interactup-reimagined-six.vercel.app";

(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, colorScheme: "light" });
  const page = await ctx.newPage();
  const shot = (name) => page.screenshot({ path: `${out}/${name}.png` });

  await page.goto(B + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2200); // let the doors finish their knock
  await shot("home");

  await page.goto(B + "/programmes/immersion/brief?students=40&days=3", { waitUntil: "networkidle" });
  await shot("brief");

  await page.goto(B + "/compare?a=immersion&b=connect-circle", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 150));
  await page.waitForTimeout(300);
  await shot("compare");

  await page.goto(B + "/events", { waitUntil: "networkidle" });
  await page.locator("#cal-h").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -30));
  await page.waitForTimeout(300);
  await shot("calendar");

  await page.goto(B + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /View in Hindi/ }).click();
  await page.getByRole("button", { name: /मिडनाइट|Midnight/ }).click();
  await page.waitForTimeout(2200);
  await shot("midnight-hindi");

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
