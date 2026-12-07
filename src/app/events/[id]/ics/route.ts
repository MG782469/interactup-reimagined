import { EVENTS, canAddToCalendar, toICS } from "@/content/events";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = EVENTS.find((x) => x.id === id);
  if (!e || !canAddToCalendar(e)) return new Response("No confirmed date for this event.", { status: 404 });
  return new Response(toICS(e), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${e.id}.ics"` },
  });
}
