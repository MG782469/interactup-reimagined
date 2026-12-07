import Link from "next/link";
import { CATALOGUE, getProgramme } from "@/content";
import { EVENTS, STATUS_LABEL, eventStatus } from "@/content/events";
import { OFFICIAL } from "@/content/official";
import { FeeLabel } from "@/components/FeeLabel";
import { DoorDemo, HeroDoors } from "@/components/HomeDoors";
import { T } from "@/lib/i18n";

const FIGURES = [
  { value: "5,000+", label: "students empowered" },
  { value: "45+", label: "colleges" },
  { value: "120+", label: "speaking and debate showcases" },
];

export default function Home() {
  const immersion = getProgramme("immersion")!;
  const featured = CATALOGUE.filter((p) => p.featured);
  const now = new Date();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10">
      <div className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow text-muted"><T>One community, four doors</T></p>
          <HeroDoors />
        </div>
        <div className="lg:sticky lg:top-6">
          <DoorDemo p={immersion} />
        </div>
      </div>

      <section aria-labelledby="featured-h" className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 id="featured-h" className="font-display text-2xl font-bold"><T>Featured programmes</T></h2>
          <Link href="/programmes" className="text-sm font-semibold underline"><T>All</T> {CATALOGUE.length} →</Link>
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {featured.map((p) => (
            <li key={p.id}>
              <Link href={`/programmes/${p.id}`} className="card flex h-full flex-col p-4 transition-transform hover:-translate-y-0.5">
                <span className="font-display text-lg font-bold">{p.title}</span>
                <span className="mt-1 text-sm">{p.tagline}</span>
                <span className="mt-auto pt-3"><FeeLabel fee={p.fee} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="events-h" className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 id="events-h" className="font-display text-2xl font-bold"><T>Community challenges</T></h2>
          <Link href="/events" className="text-sm font-semibold underline"><T>Events</T> →</Link>
        </div>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {EVENTS.map((e) => (
            <li key={e.id} className="rounded-2xl border-2 border-ink bg-white p-4">
              <p className="text-xs font-bold tracking-widest uppercase text-muted"><T>{STATUS_LABEL[eventStatus(e, now)]}</T></p>
              <p className="mt-1 font-semibold">{e.title}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted"><T>{"No dates are published for these yet, so we don't show a countdown."}</T></p>
      </section>

      <section aria-labelledby="reach-h" className="mt-14">
        <h2 id="reach-h" className="eyebrow"><T>Reach so far</T></h2>
        <dl className="mt-3 grid grid-cols-3 gap-3">
          {FIGURES.map((f) => (
            <div key={f.label} className="flex flex-col-reverse rounded-xl border-2 border-ink bg-white p-3">
              <dt className="text-xs text-muted md:text-sm"><T>{f.label}</T></dt>
              <dd className="font-display text-2xl font-bold md:text-4xl">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">
          <T>Source: the impact section on</T> <a className="underline" href={OFFICIAL.home}>interactup.in</a>
          <T>, read on 7 December 2026.</T>
        </p>
      </section>
    </div>
  );
}
export const revalidate = 3600;
