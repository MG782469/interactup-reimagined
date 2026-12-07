import { describe, expect, it } from "vitest";
import { resolveDoor } from "@/lib/door";
import { estimateCost } from "@/lib/estimate";
import { composeDraft, draftIsComplete } from "@/lib/draft";
import { getProgramme } from "@/content";

describe("door rules", () => {
  it("a door in the link wins over the saved choice", () => {
    expect(resolveDoor("college", "student")).toEqual({ door: "college", source: "url", invalidUrlDoor: false });
  });
  it("falls back to the saved choice, then to neutral", () => {
    expect(resolveDoor(null, "brand").door).toBe("brand");
    expect(resolveDoor(undefined, null)).toEqual({ door: null, source: "none", invalidUrlDoor: false });
  });
  it("ignores an invalid door in the link and says so", () => {
    expect(resolveDoor("admin", "student")).toEqual({ door: "student", source: "saved", invalidUrlDoor: true });
    expect(resolveDoor("admin", null).door).toBeNull();
  });
});

describe("cost estimator uses the stored Immersion facts", () => {
  const p = getProgramme("immersion")!;
  if (p.fee.status !== "paid" || !p.fee.ratePerStudentDay || !p.days || !p.minCohort) throw new Error("facts");
  const limits = { minCohort: p.minCohort, minDays: p.days.min, maxDays: p.days.max, rate: p.fee.ratePerStudentDay };

  it("shows the calculation from the concept", () => {
    const e = estimateCost({ students: 30, days: 3 }, limits);
    expect(e).toMatchObject({ ok: true, total: 270000 });
    if (e.ok) expect(e.formula).toBe("30 students × 3 days × ₹3,000 = ₹2,70,000");
  });
  it("matches the official estimator's default (20 students, 2 days = ₹1,20,000)", () => {
    expect(estimateCost({ students: 20, days: 2 }, limits)).toMatchObject({ ok: true, total: 120000 });
  });
  it("refuses cohorts below the minimum and days outside the range", () => {
    expect(estimateCost({ students: 19, days: 2 }, limits).ok).toBe(false);
    expect(estimateCost({ students: 20, days: 8 }, limits).ok).toBe(false);
    expect(estimateCost({ students: 20, days: 1 }, limits).ok).toBe(false);
  });
});

describe("enquiry drafts", () => {
  it("contains a programme, a contribution and a clear request", () => {
    const t = composeDraft({ purpose: "club", programme: "University Immersion Programme", senderName: "E-Cell", idea: "Host a practice pitch session" });
    expect(t).toContain("E-Cell");
    expect(draftIsComplete(t, "University Immersion Programme")).toBe(true);
  });
  it("is not complete without a real sender name, and never invents one", () => {
    const t = composeDraft({ purpose: "brand", programme: "Mind Nutrients", senderName: "", idea: "Set a casing problem" });
    expect(t).not.toContain("on behalf of our brand");
    expect(t).toContain("(add your brand name)");
    expect(draftIsComplete(t, "Mind Nutrients")).toBe(false);
  });
  it("is not complete without a contribution", () => {
    const t = composeDraft({ purpose: "brand", programme: "Mind Nutrients", senderName: "", idea: "" });
    expect(draftIsComplete(t, "Mind Nutrients")).toBe(false);
  });
});
