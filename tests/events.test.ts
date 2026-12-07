import { describe, expect, it } from "vitest";
import { EVENTS, canAddToCalendar, eventStatus, eventsOnDay, monthGrid, toICS, type IUEvent } from "@/content/events";

const base: IUEvent = {
  id: "t",
  title: "Test event",
  kind: "meetup",
  summary: "A test event for status rules.",
  register: { label: "Register", href: "https://example.org" },
  source: "test fixture, not real",
  lastVerified: "2026-12-07",
};
const now = new Date("2026-12-07T12:00:00+05:30");

describe("event status", () => {
  it("no deadline → Check registration", () => expect(eventStatus(base, now)).toBe("check"));
  it("deadline more than 3 days away → open", () =>
    expect(eventStatus({ ...base, registrationDeadline: "2026-12-20T23:59:00+05:30" }, now)).toBe("open"));
  it("deadline within 3 days → closing soon", () =>
    expect(eventStatus({ ...base, registrationDeadline: "2026-12-09T23:59:00+05:30" }, now)).toBe("closing-soon"));
  it("exactly at the boundary is still closing soon", () =>
    expect(eventStatus({ ...base, registrationDeadline: "2026-12-10T12:00:00+05:30" }, now)).toBe("closing-soon"));
  it("deadline passed → closed, even if the event is in the future", () =>
    expect(
      eventStatus({ ...base, startsAt: "2026-12-20T10:00:00+05:30", registrationDeadline: "2026-12-06T23:59:00+05:30" }, now),
    ).toBe("closed"));
  it("a verified early closure overrides a future deadline", () =>
    expect(eventStatus({ ...base, registrationDeadline: "2026-12-20T23:59:00+05:30", verifiedClosed: true }, now)).toBe("closed"));
});

describe("calendar", () => {
  it("no calendar button without a confirmed start and end", () => {
    expect(canAddToCalendar(base)).toBe(false);
    expect(canAddToCalendar({ ...base, startsAt: "2026-12-20T10:00:00+05:30" })).toBe(false);
  });
  it("builds a valid ICS file in UTC", () => {
    const ics = toICS({ ...base, startsAt: "2026-12-20T10:00:00+05:30", endsAt: "2026-12-20T12:00:00+05:30" });
    expect(ics).toContain("DTSTART:20261220T043000Z");
    expect(ics).toContain("DTEND:20261220T063000Z");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });
  it("shipped events publish no dates, so all say Check registration", () => {
    expect(EVENTS.length).toBe(3);
    for (const e of EVENTS) expect(eventStatus(e, now)).toBe("check");
  });
});

describe("calendar", () => {
  it("lays out a month Monday-first with the right number of days", () => {
    const weeks = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(weeks[0][0]).toBeNull();
    expect(weeks[0][1]).toBe("2026-12-01");
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });
  it("places an event on its India-time date, and never places an undated one", () => {
    const b0 = { kind: "meetup", summary: "A test event for the calendar.", register: { label: "x", href: "https://example.com" }, source: "test source", lastVerified: "2026-12-07" } as const;
    const late = { ...b0, id: "late", title: "Late", startsAt: "2026-12-07T20:00:00+00:00" }; // 8 Dec, 01:30 IST
    const undated = { ...b0, id: "undated", title: "Undated" };
    expect(eventsOnDay([late, undated], "2026-12-08").map((e) => e.id)).toEqual(["late"]);
    expect(eventsOnDay([late, undated], "2026-12-07")).toEqual([]);
  });
});
