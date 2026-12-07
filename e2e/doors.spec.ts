import { expect, test } from "@playwright/test";
import { door, doorGroup, pressedDoor } from "./helpers";

test.describe("door rules", () => {
  test("no door → neutral view with four choices", async ({ page }) => {
    await page.goto("/programmes/immersion");
    await expect(page.getByText("Pick a view to see your next step")).toBeVisible();
    await expect(doorGroup(page).locator('[aria-checked="true"]')).toHaveCount(0);
  });

  test("the role selector is a radio group: one tab stop, arrow keys change the role", async ({ page }) => {
    await page.goto("/programmes/immersion?door=student");
    const student = door(page, "Student");
    await expect(student).toHaveAttribute("aria-checked", "true");
    await expect(doorGroup(page).locator('[tabindex="0"]')).toHaveCount(1);
    await student.focus();
    await page.keyboard.press("ArrowRight");
    await expect(door(page, "College")).toBeFocused();
    await expect(page).toHaveURL(/door=college/);
    expect(await pressedDoor(page)).toBe("College");
    await page.keyboard.press("End");
    await expect(page).toHaveURL(/door=community/);
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/door=student/);
  });

  test("a door in the link wins over the saved choice, and the saved choice returns without one", async ({ page }) => {
    await page.goto("/programmes/immersion");
    await door(page, "Student").click();
    await expect(page).toHaveURL(/door=student/);
    await page.goto("/programmes/immersion?door=college");
    expect(await pressedDoor(page)).toBe("College");
    await page.goto("/programmes/immersion");
    await expect(page).toHaveURL(/door=student/);
    expect(await pressedDoor(page)).toBe("Student");
  });

  test("Back returns to the previous view", async ({ page }) => {
    await page.goto("/programmes/immersion?door=student");
    await door(page, "Brand").click();
    await expect(page).toHaveURL(/door=brand/);
    await page.goBack();
    await expect(page).toHaveURL(/door=student/);
    expect(await pressedDoor(page)).toBe("Student");
  });

  test("an invalid door falls back and says so", async ({ page }) => {
    await page.goto("/programmes/immersion?door=admin");
    await expect(page.getByText("doesn't exist")).toBeVisible();
  });

  test("the title and layout stay put; only the details change", async ({ page }) => {
    await page.goto("/programmes/immersion?door=student");
    const h1 = page.getByRole("heading", { level: 1 });
    const before = await h1.boundingBox();
    await door(page, "College").click();
    await expect(page.getByText("What it takes")).toBeVisible();
    expect(await h1.boundingBox()).toEqual(before);
  });
});

test.describe("every door leads somewhere real", () => {
  test("Student on a cohort programme shares the faculty view, never Apply", async ({ page }) => {
    await page.goto("/programmes/immersion?door=student");
    await expect(page.getByRole("heading", { name: /Share with faculty/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /^Apply/ })).toHaveCount(0);
  });

  test("Student on an individual programme applies on the official form", async ({ page }) => {
    await page.goto("/programmes/fluency-coaching?door=student");
    await expect(page.getByRole("link", { name: /Apply on the official form/ }).first()).toHaveAttribute("href", "https://forms.gle/SZy3e6jAoV2F4b1NA");
  });

  test("College goes to the official Immersion page, with the cost basis", async ({ page }) => {
    await page.goto("/programmes/immersion?door=college");
    await expect(page.getByRole("link", { name: /View official programme/ }).first()).toHaveAttribute("href", "https://www.interactup.in/immersion.html");
    await expect(page.getByText("per student per day").first()).toBeVisible();
  });

  test("Brand drafts an enquiry with all three parts", async ({ page }) => {
    await page.goto("/programmes/immersion?door=brand");
    await page.getByLabel("Brand or company name").fill("Acme");
    const text = await page.getByLabel("Preview (you can edit it)").inputValue();
    expect(text).toContain("Acme");
    expect(text).toContain("University Immersion Programme");
    expect(text).toMatch(/contribute: \S/);
    await expect(page.getByRole("link", { name: "Open in WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/918383848516\?text=/);
  });

  test("Club: Attend and Propose are separate actions with different destinations", async ({ page }) => {
    await page.goto("/programmes/immersion?door=community");
    await expect(page.getByText("No upcoming date is confirmed.")).toBeVisible();
    await page.getByRole("button", { name: "Attend an event" }).click();
    await expect(page.getByRole("link", { name: /See official announcements/ }).first()).toHaveAttribute("href", /#announcements$/);
    await page.getByRole("button", { name: "Propose a collaboration" }).click();
    await expect(page.getByRole("heading", { name: "Draft a proposal" })).toBeVisible();
  });
});

test.describe("cost estimator uses the stored facts", () => {
  test("shows the calculation and refuses invalid cohorts", async ({ page }) => {
    await page.goto("/programmes/immersion?door=college");
    await expect(page.getByText("30 students × 3 days × ₹3,000 = ₹2,70,000")).toBeVisible();
    await page.getByLabel("Students").fill("19");
    await expect(page.getByText("Cohorts start at 20 students.")).toBeVisible();
    await page.getByLabel("Students").fill("20");
    await page.getByLabel("Days").selectOption("2");
    await expect(page.getByText("20 students × 2 days × ₹3,000 = ₹1,20,000")).toBeVisible();
  });
});
