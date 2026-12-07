import { expect, test } from "@playwright/test";

const pick = (page: import("@playwright/test").Page, ...labels: string[]) =>
  labels.reduce((p, l) => p.then(() => page.getByText(l, { exact: true }).click()), Promise.resolve());

test("happy path on the real catalogue: Fluency Coaching first, with reasons", async ({ page }) => {
  await page.goto("/circle");
  await pick(page, "Speak with confidence", "I'll join myself", "Weekly", "Free only");
  const first = page.getByRole("listitem").filter({ hasText: "Strong fit" });
  await expect(first.getByRole("heading", { name: "Certified Fluency Coaching" })).toBeVisible();
  await expect(first.getByText("You can meet weekly; it runs weekly batches.")).toBeVisible();
});

test("honest zero on the real catalogue: no confirmed free option for career, and why", async ({ page }) => {
  await page.goto("/circle");
  await pick(page, "Grow my career profile", "I'll join myself");
  await pick(page, "Student (not MBA or CA)", "Doesn't matter", "Free only");
  await expect(page.getByText(/^No confirmed free option matches this combination\./)).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit answers" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse all programmes" })).toBeVisible();
});

test("the profile question appears only when it changes the result", async ({ page }) => {
  await page.goto("/circle");
  await pick(page, "Speak with confidence", "I'll join myself");
  await expect(page.getByText("Which describes you?")).toHaveCount(0);
  await pick(page, "Meet people in my field");
  await expect(page.getByText("Which describes you?")).toBeVisible();
});

test("'bring a programme to my college' skips 'who is it for' and leads with Immersion", async ({ page }) => {
  await page.goto("/circle");
  await pick(page, "Bring a programme to my college");
  await expect(page.getByText("Who is it for?")).toHaveCount(0);
  await expect(page.getByText("How often can you show up?")).toHaveCount(0);
  await pick(page, "Any");
  await expect(page.getByRole("heading", { name: "University Immersion Programme" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See the College view →" }).first()).toHaveAttribute("href", "/programmes/immersion?door=college");
  await expect(page.getByText("Your college can book this programme for a group of 20 or more students.")).toBeVisible();
});

test("the finder is fully usable with the keyboard", async ({ page }) => {
  await page.goto("/circle");
  const first = page.getByRole("radio", { name: "Speak with confidence" });
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio", { name: "Find supportive friends" })).toBeChecked();
});
