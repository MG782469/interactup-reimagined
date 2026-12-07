import { expect, test } from "@playwright/test";
import { pressedDoor } from "./helpers";

test("the key journey: a student copies the faculty link; a professor cold-opens the College view", async ({ page, browser, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/programmes/immersion?door=student");
  await page.getByRole("button", { name: "Copy faculty link" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Link copied." })).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/programmes\/immersion\?door=college$/);

  const professor = await browser.newContext(); // fresh browser: nothing saved
  const p = await professor.newPage();
  await p.goto(link);
  expect(await pressedDoor(p)).toBe("College");
  await expect(p.getByText("2–7 days", { exact: true })).toBeVisible();
  await expect(p.getByText("20+ students", { exact: true })).toBeVisible();
  await expect(p.getByRole("link", { name: /View official programme/ }).first()).toBeVisible();
  await professor.close();
});

test("if copying fails, the link stays visible in a selectable field", async ({ page }) => {
  await page.goto("/programmes/immersion?door=student");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) } });
  });
  await page.getByRole("button", { name: "Copy faculty link" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Couldn't copy automatically." })).toBeVisible();
  await expect(page.getByLabel("Faculty link")).toHaveValue(/\?door=college$/);
});

test("the faculty link's preview is the Faculty view, with an image", async ({ page, request }) => {
  await page.goto("/programmes/immersion?door=college");
  await expect(page).toHaveTitle(/Faculty view/);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/\/og\/immersion\?door=college$/);
  const img = await request.get(new URL(og!).pathname + "?door=college");
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toBe("image/png");
});

test("the home demo's 'Share with faculty' opens the share section with its heading focused", async ({ page }) => {
  await page.goto("/");
  const demo = page.getByRole("region", { name: "Try it: one programme, four doors" });
  await demo.getByRole("link", { name: "Share with faculty →" }).click();
  await expect(page).toHaveURL(/\/programmes\/immersion\?door=student#share$/);
  await expect(page.locator("#share-h")).toBeFocused();
});
