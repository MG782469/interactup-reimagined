import type { Metadata } from "next";
import { OFFICIAL } from "@/content/official";

export const metadata: Metadata = { title: "About", description: "InteractUp's mission and pillars, and what this concept redesign changes." };

const PILLARS = [
  { name: "Supportive peer network", text: "Students, MBAs, CAs and creatives connect as peers, without ego." },
  { name: "Fearless impromptu expression", text: "Weekly fluency batches to beat stage fear." },
  { name: "Wellness and real bonds", text: "Curated wellness circles where strangers become a support system." },
];

const CHANGES = [
  ["Programmes are written for students only", "Four views of the same programme: student, college, brand, club", "The brief asks for four audiences; the live site's buttons are mostly “Apply”"],
  ["The finder returns results without reasons", "Every result says why it fits and where its fee comes from", "A recommendation people can check is one they trust"],
  ["Colleges must find immersion.html on their own", "Students send a faculty link that opens the College view", "Students discover the programme; colleges book it"],
  ["Partnership queries go to one WhatsApp number", "Brands and clubs get a drafted enquiry with a concrete proposal", "A specific message gets a faster, better answer"],
  ["Competitions show no dates or status", "Status only when there is a date; event date and deadline kept apart", "No false urgency, no stale countdowns"],
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">About</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">A community of student builders</h1>
      <p className="mt-2 max-w-2xl text-lg">
        InteractUp describes itself as a community of student builders and creative minds, upskilling, networking and
        growing together. Its message: you don&apos;t have to be great to start, but you have to start to be great.
      </p>

      <h2 className="mt-10 font-display text-2xl font-bold">Three pillars</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {PILLARS.map((p) => (
          <li key={p.name} className="card p-4">
            <p className="font-semibold">{p.name}</p>
            <p className="mt-1 text-sm">{p.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        The National Core Committee is listed on the{" "}
        <a className="underline" href={`${OFFICIAL.home}#committee`}>official site</a>.
      </p>

      <h2 className="mt-14 font-display text-2xl font-bold">About this redesign</h2>
      <p className="mt-2 max-w-2xl">
        This is a concept built for the InteractUp Nexus Hackathon 2026, not the official website. It keeps what the
        live site already does well (a finder, a college immersion page, official forms) and changes how each visitor
        finds their next step.
      </p>
      <div tabIndex={0} role="region" aria-label="What changed and why (scrolls sideways)" className="mt-4 overflow-x-auto rounded-2xl border-2 border-ink bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">What changed and why</caption>
          <thead className="border-b-2 border-ink bg-cream">
            <tr><th scope="col" className="p-3">On the live site today</th><th scope="col" className="p-3">In this redesign</th><th scope="col" className="p-3">Why</th></tr>
          </thead>
          <tbody>
            {CHANGES.map(([a, b, c]) => (
              <tr key={a} className="border-b border-ink/15 last:border-0 align-top">
                <td className="p-3">{a}</td><td className="p-3 font-semibold">{b}</td><td className="p-3 text-muted">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 className="mt-8 font-display text-xl font-bold">House rules for content</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Every fact has a source and a date it was checked. The build fails without one.</li>
        <li>A fee is “not confirmed” until InteractUp&apos;s own site says free or paid.</li>
        <li>No invented testimonials, logos, numbers or dates.</li>
        <li>Every sign-up and proposal goes to InteractUp&apos;s own forms. This site stores nothing.</li>
      </ul>
    </div>
  );
}
