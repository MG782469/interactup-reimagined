import { z } from "zod";
import eventsData from "../../content/events.json";
import { parseContent } from "./check";

// The event date and the registration deadline are separate fields: an event in
// the future can already be closed for registration. A verified "closed" flag
// overrides any countdown. With no published dates, status is "Check registration".

export const EventSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3),
  kind: z.enum(["competition", "workshop", "challenge", "meetup"]),
  summary: z.string().min(10),
  /** ISO date-time with timezone, only when confirmed. */
  startsAt: z.string().datetime({ offset: true }).optional(),
  endsAt: z.string().datetime({ offset: true }).optional(),
  registrationDeadline: z.string().datetime({ offset: true }).optional(),
  verifiedClosed: z.boolean().optional(),
  location: z.string().optional(),
  register: z.object({ label: z.string(), href: z.string().url() }),
  source: z.string().min(10),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type IUEvent = z.infer<typeof EventSchema>;

export type EventStatus = "open" | "closing-soon" | "closed" | "check";

export function eventStatus(e: IUEvent, now: Date, soonDays = 3): EventStatus {
  if (e.verifiedClosed) return "closed";
  if (!e.registrationDeadline) return "check";
  const left = new Date(e.registrationDeadline).getTime() - now.getTime();
  if (left < 0) return "closed";
  if (left <= soonDays * 86_400_000) return "closing-soon";
  return "open";
}

export const STATUS_LABEL: Record<EventStatus, string> = {
  open: "Open for registration",
  "closing-soon": "Closing soon",
  closed: "Registration closed",
  check: "Check registration",
};

/** Only a confirmed start and end time can go into a calendar. */
export const canAddToCalendar = (e: IUEvent) => Boolean(e.startsAt && e.endsAt);

const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");

export function toICS(e: IUEvent): string {
  if (!e.startsAt || !e.endsAt) throw new Error("No confirmed date and time");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InteractUp reimagined//EN",
    "BEGIN:VEVENT",
    `UID:${e.id}@interactup-reimagined`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(e.startsAt)}`,
    `DTEND:${icsDate(e.endsAt)}`,
    `SUMMARY:${icsText(e.title)}`,
    `DESCRIPTION:${icsText(`${e.summary} Register: ${e.register.href}`)}`,
    ...(e.location ? [`LOCATION:${icsText(e.location)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

// The events live in content/events.json (from the "Active competitions" section of
// interactup.in, 7 Dec 2026). No dates or deadlines are published there, so every status
// is "Check registration". Checked against the schema when the site builds.
export const EVENTS: IUEvent[] = parseContent(z.array(EventSchema), eventsData, "content/events.json");

/** Calendar date (YYYY-MM-DD) of an instant in India time. */
export const istDay = (iso: string | Date) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Weeks of a month, Monday first; days outside the month are null. month is 0-11. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(Date.UTC(year, month, 1));
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Only events with a confirmed start appear on the calendar. */
export const eventsOnDay = (list: IUEvent[], day: string) => list.filter((e) => e.startsAt && istDay(e.startsAt) === day);
