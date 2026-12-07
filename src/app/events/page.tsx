import type { Metadata } from "next";
import { EVENTS, STATUS_LABEL, canAddToCalendar, eventStatus, istDay } from "@/content/events";
import { EventCalendar } from "@/components/EventCalendar";
import { T } from "@/lib/i18n";
import { OFFICIAL } from "@/content/official";

export const metadata: Metadata = { title: "Events", description: "Open InteractUp challenges, with honest registration status." };
export const revalidate = 3600;

const KIND: Record<string, string> = { competition: "Competition", workshop: "Workshop", challenge: "Challenge", meetup: "Meetup" };
const STATUS_STYLE: Record<string, string> = {
  open: "bg-college text-[#121212]",
  "closing-soon": "bg-brand text-[#121212]",
  closed: "bg-ink text-cream",
  check: "bg-white text-ink border-dashed",
};

export default function EventsPage() {
  const now = new Date();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">Events</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl"><T>Community challenges</T></h1>
      <p className="mt-2 max-w-2xl">
        We show a status only when there is a date to base it on. The event date and the registration deadline are
        kept apart, because an event can still be ahead while registration has already closed.
      </p>
      <ul className="mt-6 grid gap-5 md:grid-cols-3">
        {EVENTS.map((e) => {
          const s = eventStatus(e, now);
          return (
            <li key={e.id} id={`event-${e.id}`} className="card flex scroll-mt-4 flex-col p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-widest uppercase text-muted">{KIND[e.kind]}</span>
                <span className={`rounded-full border-2 border-ink px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[s]}`}><T>{STATUS_LABEL[s]}</T></span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold">{e.title}</h2>
              <p className="mt-1 text-sm">{e.summary}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-muted">Event date</dt><dd className="font-semibold">{e.startsAt ? new Date(e.startsAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "Not published"}</dd></div>
                <div><dt className="text-muted">Register by</dt><dd className="font-semibold">{e.registrationDeadline ? new Date(e.registrationDeadline).toLocaleString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }) : "Not published"}</dd></div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {s !== "closed" && (
                  <a className="btn btn-dark" href={e.register.href} target="_blank" rel="noopener noreferrer">{e.register.label} →</a>
                )}
                {canAddToCalendar(e) && <a className="btn" href={`/events/${e.id}/ics`}>Add to calendar (reminder)</a>}
              </div>
            </li>
          );
        })}
      </ul>
      <EventCalendar events={EVENTS} today={istDay(now)} />
      <div className="card mt-8 p-5">
        <h2 className="font-display text-xl font-bold">Looking for dates?</h2>
        <p className="mt-1">No upcoming date is confirmed on InteractUp&apos;s site right now.</p>
        <a className="btn mt-3" href={OFFICIAL.announcements} target="_blank" rel="noopener noreferrer">View official announcements →</a>
      </div>
    </div>
  );
}
