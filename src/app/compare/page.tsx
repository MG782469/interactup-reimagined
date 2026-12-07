import type { Metadata } from "next";
import Link from "next/link";
import { CATALOGUE, getProgramme } from "@/content";
import type { Programme } from "@/content/schema";
import { feeText } from "@/lib/fee";
import { CADENCE, GOAL_LABEL, whoText } from "@/lib/labels";

export const metadata: Metadata = { title: "Compare programmes" };

type Props = { searchParams: Promise<{ a?: string; b?: string }> };

const NOT = "Not published";
const ROWS: [string, (p: Programme) => string][] = [
  ["Who it's for", whoText],
  ["Schedule", (p) => p.commitment ?? CADENCE[p.cadence]],
  ["Fee", (p) => feeText(p.fee)],
  ["Group size", (p) => p.groupSize ?? (p.minCohort ? `${p.minCohort}+ students` : NOT)],
  ["Duration", (p) => (p.days ? `${p.days.min}–${p.days.max} days` : NOT)],
  ["Where", (p) => p.city ?? NOT],
  ["Good for", (p) => p.goals.map((g) => GOAL_LABEL[g]).join(", ")],
  ["What you do", (p) => p.highlights.map((h) => h.name).join(", ")],
  ["How to join", (p) => (p.entry === "cohort" ? "Your college requests a proposal" : p.inviteOnly ? "Apply for an invitation" : p.actions.student.kind === "link" ? p.actions.student.label : "Share it with your college")],
];

/** Two programmes side by side. Works without JavaScript: the pickers are a plain GET form. */
export default async function ComparePage({ searchParams }: Props) {
  const q = await searchParams;
  const a = getProgramme(q.a ?? "") ?? CATALOGUE.find((p) => p.featured)!;
  const b = getProgramme(q.b ?? "") ?? CATALOGUE.find((p) => p.featured && p.id !== a.id)!;

  const Picker = ({ name, value, label }: { name: string; value: string; label: string }) => (
    <div>
      <label htmlFor={`pick-${name}`} className="text-sm font-semibold">{label}</label>
      <select id={`pick-${name}`} name={name} defaultValue={value} className="field mt-1">
        {CATALOGUE.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">Side by side</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">Compare programmes</h1>
      <form action="/compare" className="card mt-6 grid items-end gap-3 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <Picker name="a" value={a.id} label="First programme" />
        <Picker name="b" value={b.id} label="Second programme" />
        <button type="submit" className="btn btn-dark">Compare</button>
      </form>

      <div className="relative mt-6 overflow-x-auto" role="region" aria-label="Comparison" tabIndex={0}>
        <table className="w-full min-w-[560px] border-separate border-spacing-0 overflow-hidden rounded-2xl border-2 border-ink bg-white text-left text-sm">
          <caption className="sr-only">{a.title} compared with {b.title}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-36 border-b-2 border-ink p-3"><span className="sr-only">Detail</span></th>
              {[a, b].map((p) => (
                <th key={p.id} scope="col" className="border-b-2 border-l-2 border-ink p-3 align-top">
                  <span className="font-display text-lg font-bold">{p.title}</span>
                  <span className="mt-0.5 block font-normal text-muted">{p.tagline}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, get], i) => {
              const [va, vb] = [get(a), get(b)];
              return (
                <tr key={label} className={i % 2 ? "bg-cream/60" : ""}>
                  <th scope="row" className="p-3 align-top font-semibold">{label}</th>
                  {[va, vb].map((v, j) => (
                    <td key={j} className={`border-l-2 border-ink p-3 align-top ${v === NOT ? "text-muted" : ""} ${va !== vb ? "" : "text-ink/80"}`}>{v}</td>
                  ))}
                </tr>
              );
            })}
            <tr>
              <th scope="row" className="p-3"><span className="sr-only">Open</span></th>
              {[a, b].map((p) => (
                <td key={p.id} className="border-l-2 border-ink p-3">
                  <Link href={`/programmes/${p.id}`} className="btn btn-dark">Open <span className="sr-only">{p.title}</span> →</Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">From the same stored facts as every other page; &ldquo;Not published&rdquo; means InteractUp hasn&apos;t said.</p>
    </div>
  );
}
