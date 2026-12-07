import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests. By default they run against the local dev server on port 3100.
 * To test a deployment: BASE_URL=https://your-site.vercel.app npx playwright test
 * Locally they reuse Microsoft Edge; CI installs Playwright's Chromium.
 */
const CI = !!process.env.CI;
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3100";
const channel = CI ? undefined : "msedge";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  projects: [
    { name: "phone-375", use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, hasTouch: true, channel } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npx next dev -p 3100", url: BASE_URL, reuseExistingServer: true, timeout: 180_000 },
});
