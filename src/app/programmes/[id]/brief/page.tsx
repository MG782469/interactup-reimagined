import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProgramme } from "@/content";
import { estimateCost, inr } from "@/lib/estimate";
import { PrintButton } from "@/components/PrintButton";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ students?: string; days?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProgramme((await params).id);
  return p ? { title: `${p.title} · Proposal brief` } : {};
}

const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * A one-page brief a professor can save as PDF and forward to the HOD or IQAC.
 * Every number comes from the stored programme facts; the estimate is a starting figure, not a quote.
 */
export default async function BriefPage({ params, searchParams }: Props) {
  const p = getProgramme((await params).id);
  if (!p || p.entry !== "cohort" || !p.days || !p.minCohort || p.fee.status !== "paid" || !p.fee.ratePerStudentDay) notFound();
  const q = await searchParams;
  const limits = { minCohort: p.minCohort, minDays: p.days.min, maxDays: p.days.max, rate: p.fee.ratePerStudentDay };
  const asked = { students: Number(q.students ?? 30), days: Number(q.days ?? 3) };
  const askedEstimate = estimateCost(asked, limits);
  const estimate = askedEstimate.ok ? askedEstimate : estimateCost({ students: Math.max(30, p.minCohort), days: Math.min(3, p.days.max) }, limits);
  const official = p.actions.college.kind === "link" ? p.actions.college.href : p.sourceUrl;

  return (
    <div className="brief mx-auto max-w-3xl px-4 pt-8 print:max-w-none print:px-0 print:pt-0">
      <div className="mb-6 flex flex-wrap items-center gap-2 print:hidden">
        <PrintButton />
        <Link href={`/programmes/${p.id}?door=college`} className="btn">
          ← Back to the College view
        </Link>
        <p className="w-full text-sm text-muted">In the print dialog, choose &ldquo;Save as PDF&rdquo; as the printer.</p>
      </div>

      <article className="card p-6 print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-ink pb-4">
          <p className="eyebrow text-muted">Proposal brief · for the HOD, IQAC or placement cell</p>
          <h1 className="mt-1 font-display text-3xl font-bold">{p.title}</h1>
          <p className="mt-1 text-lg">{p.tagline}</p>
          <p className="mt-3 text-sm">
            Prepared for: <span className="inline-block min-w-56 border-b border-ink">&nbsp;</span> (college and department)
          </p>
        </header>

        <section className="mt-5">
          <h2 className="eyebrow">At a glance</h2>
          <dl className="mt-2 grid grid-cols-3 gap-3">
            <div className="rounded-xl border-2 border-ink p-3"><dt className="text-sm text-muted">Duration</dt><dd className="font-semibold">{p.days.min}–{p.days.max} days</dd></div>
            <div className="rounded-xl border-2 border-ink p-3"><dt className="text-sm text-muted">Group size</dt><dd className="font-semibold">{p.minCohort}+ students</dd></div>
            <div className="rounded-xl border-2 border-ink p-3"><dt className="text-sm text-muted">Starting rate</dt><dd className="font-semibold">{inr(limits.rate)} per student per day</dd></div>
          </dl>
          {p.city && <p className="mt-2 text-sm">Location: {p.city}.</p>}
        </section>

        <section className="mt-5">
          <h2 className="eyebrow">Starting estimate</h2>
          {estimate.ok && <p className="mt-2 font-display text-2xl font-bold">{estimate.formula}</p>}
          {!askedEstimate.ok && <p className="mt-1 text-sm">The numbers in the link were outside the programme&apos;s limits ({askedEstimate.reason}), so this uses 30 students for 3 days.</p>}
          <p className="mt-1 text-sm text-muted">A starting figure from the published rate, not a quote. Final quotes depend on accommodation and custom workshops.</p>
        </section>

        <section className="mt-5">
          <h2 className="eyebrow">What students do</h2>
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {p.highlights.map((h) => (
              <li key={h.name} className="rounded-xl border-2 border-ink p-3 break-inside-avoid">
                <p className="font-semibold">{h.name}</p>
                <p className="text-sm text-muted">{h.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {p.included && (
          <section className="mt-5">
            <h2 className="eyebrow">Included</h2>
            <p className="mt-2">{p.included.join(", ")}.</p>
          </section>
        )}

        <section className="mt-5 rounded-xl border-2 border-ink bg-cream p-4 print:bg-transparent">
          <h2 className="eyebrow">Next step</h2>
          <p className="mt-2">Request a proposal on InteractUp&apos;s official page:</p>
          <p className="mt-1 font-mono text-sm break-all">{official}</p>
        </section>

        <footer className="mt-5 border-t-2 border-ink pt-3 text-xs text-muted">
          Facts from InteractUp&apos;s published information ({p.sourceUrl}), checked on {fmtDate(p.lastVerified)}. Made with a
          concept redesign of the InteractUp website; this is not an official InteractUp document.
        </footer>
      </article>
    </div>
  );
}
