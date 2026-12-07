"use client";

import { useState } from "react";
import { eventsOnDay, monthGrid, type IUEvent } from "@/content/events";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Month view of events with confirmed dates. Undated events are listed, not guessed onto a day. */
export function EventCalendar({ events, today }: { events: IUEvent[]; today: string }) {
  const [y0, m0] = today.split("-").map(Number);
  const [cursor, setCursor] = useState({ y: y0, m: m0 - 1 });
  const weeks = monthGrid(cursor.y, cursor.m);
  const title = new Date(Date.UTC(cursor.y, cursor.m, 1)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  const dated = events.filter((e) => e.startsAt);
  const shift = (n: number) => setCursor(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }));

  return (
    <section aria-labelledby="cal-h" className="card mt-8 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="cal-h" className="font-display text-xl font-bold" aria-live="polite">{title}</h2>
        <div className="flex gap-2">
          <button type="button" className="btn !min-h-10 !px-3" onClick={() => shift(-1)}>← <span className="sr-only">Previous month</span></button>
          <button type="button" className="btn !min-h-10 !px-3" onClick={() => shift(1)}><span className="sr-only">Next month</span> →</button>
        </div>
      </div>
      <table className="mt-3 w-full table-fixed border-collapse text-center text-sm">
        <caption className="sr-only">Events in {title}</caption>
        <thead>
          <tr>{WEEK.map((d) => <th key={d} scope="col" className="pb-1 text-xs font-semibold text-muted">{d}</th>)}</tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              {w.map((day, j) => {
                const list = day ? eventsOnDay(events, day) : [];
                return (
                  <td key={j} className={`h-14 border border-ink/15 align-top ${day === today ? "bg-student/10 font-bold" : ""}`}>
                    {day && (
                      <>
                        <span className="block pt-1 text-xs" aria-current={day === today ? "date" : undefined}>{Number(day.slice(8))}</span>
                        {list.map((e) => (
                          <a key={e.id} href={`#event-${e.id}`} className="mx-0.5 mt-0.5 block truncate rounded bg-club px-1 text-[10px] font-semibold text-[#121212]">{e.title}</a>
                        ))}
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {dated.length === 0 && (
        <p className="mt-3 text-sm">
          No InteractUp event has a confirmed date yet, so the calendar is empty rather than guessed. Dated events appear
          here with an &ldquo;Add to calendar&rdquo; reminder.
        </p>
      )}
    </section>
  );
}
