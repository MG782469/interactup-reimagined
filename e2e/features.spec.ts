import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { door } from "./helpers";

test("a college gets a one-page proposal brief with the numbers it chose", async ({ page }) => {
  await page.goto("/programmes/immersion?door=college");
  const students = page.getByLabel("Students", { exact: true });
  await students.fill("40");
  const brief = page.getByRole("link", { name: /Proposal brief for your HOD/ });
  await expect(brief).toHaveAttribute("href", "/programmes/immersion/brief?students=40&days=3");
  await brief.click();
  await expect(page.getByRole("heading", { level: 1, name: "University Immersion Programme" })).toBeVisible();
  await expect(page.getByText("40 students × 3 days × ₹3,000 = ₹3,60,000")).toBeVisible();
  await expect(page.getByText("not an official InteractUp document", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save as PDF" })).toBeVisible();
});

test("the brief refuses numbers outside the programme's limits and says so", async ({ page }) => {
  await page.goto("/programmes/immersion/brief?students=5&days=3");
  await expect(page.getByText("30 students × 3 days × ₹3,000 = ₹2,70,000")).toBeVisible();
  await expect(page.getByText("Cohorts start at 20 students", { exact: false })).toBeVisible();
});

test("shortlist: save, share as a link, open it elsewhere, compare two", async ({ page, browser }) => {
  await page.goto("/programmes");
  await page.getByRole("button", { name: "Save University Immersion Programme to your shortlist" }).click();
  await page.getByRole("button", { name: "Save Connect Circle to your shortlist" }).click();
  await page.goto("/shortlist");
  await expect(page.getByRole("heading", { name: "University Immersion Programme" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Connect Circle" })).toBeVisible();
  const link = await page.getByRole("textbox", { name: "Shortlist link" }).inputValue();
  expect(link).toMatch(/\/shortlist\?ids=immersion,connect-circle$/);

  // A friend opens the link on another device: same programmes, nothing else shared.
  const friend = await (await browser.newContext()).newPage();
  await friend.goto(link);
  await expect(friend.getByText("Someone shared this shortlist with you.")).toBeVisible();
  await expect(friend.getByRole("heading", { name: "Connect Circle" })).toBeVisible();

  const boxes = page.getByRole("checkbox", { name: "Compare" });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole("link", { name: "Compare the two →" }).click();
  await expect(page).toHaveURL(/\/compare\?a=immersion&b=connect-circle/);
  const table = page.getByRole("table");
  await expect(table.getByRole("row", { name: /Fee/ })).toContainText("Paid · from ₹3,000/student/day");
  await expect(table.getByRole("row", { name: /Fee/ })).toContainText("Free (confirmed)");
  await expect(table.getByRole("row", { name: /Duration/ })).toContainText("Not published");
});

test("the events calendar shows the month and never guesses a date", async ({ page }) => {
  await page.goto("/events");
  await expect(page.getByRole("table", { name: /Events in/ })).toBeVisible();
  await expect(page.getByText("No InteractUp event has a confirmed date yet", { exact: false })).toBeVisible();
  const title = page.locator("#cal-h");
  const before = await title.textContent();
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(title).not.toHaveText(before!);
});

test("Midnight theme: switches, remembers, and stays accessible", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Midnight/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/programmes/immersion?door=student");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test("Hindi: the site's own words switch, programme facts stay, and English comes back", async ({ page }) => {
  await page.goto("/circle");
  await page.getByRole("button", { name: /View in Hindi/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await expect(page.getByRole("link", { name: "अपना सर्कल खोजें" }).first()).toBeVisible();
  await page.getByText("अपने कॉलेज में प्रोग्राम लाना", { exact: true }).click();
  await page.getByText("कोई भी", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "University Immersion Programme" })).toBeVisible();
  await expect(page.getByText("आपका कॉलेज 20 या उससे ज़्यादा स्टूडेंट्स के ग्रुप के लिए यह प्रोग्राम बुक कर सकता है।")).toBeVisible();

  await page.goto("/programmes/immersion?door=college");
  await expect(page.getByRole("radiogroup", { name: "आप यहाँ किस लिए आए हैं?" })).toBeVisible();
  await expect(page.getByText("30 स्टूडेंट्स × 3 दिन × ₹3,000 = ₹2,70,000")).toBeVisible();

  await page.getByRole("button", { name: "View in English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(door(page, "College")).toHaveAttribute("aria-checked", "true");
});
