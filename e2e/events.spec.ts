import { expect, test } from "@playwright/test";

test("events without published dates say 'Check registration' and offer no calendar", async ({ page, request }) => {
  await page.goto("/events");
  await expect(page.getByText("Check registration")).toHaveCount(3);
  await expect(page.getByText("Not published").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Add to calendar" })).toHaveCount(0);
  expect((await request.get("/events/impromptu-debates/ics")).status()).toBe(404);
});
