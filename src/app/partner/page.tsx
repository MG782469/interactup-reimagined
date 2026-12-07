import type { Metadata } from "next";
import Link from "next/link";
import { CATALOGUE, getProgramme } from "@/content";
import { OFFICIAL } from "@/content/official";
import { PartnerDraft } from "@/components/PartnerDraft";

export const metadata: Metadata = {
  title: "Partner with InteractUp",
  description: "Routes for colleges, brands and clubs: an official proposal, an enquiry draft, or a collaboration proposal.",
};

export default function PartnerPage() {
  const im = getProgramme("immersion")!;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">Partner</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">Work with InteractUp</h1>
      <p className="mt-2 max-w-2xl text-lg">Three different routes, because colleges, brands and clubs need different things.</p>
      <nav aria-label="Partner routes" className="mt-4 flex flex-wrap gap-2">
        <a href="#college" className="btn">For colleges</a>
        <a href="#brand" className="btn">For brands</a>
        <a href="#club" className="btn">For clubs and communities</a>
      </nav>

      <section id="college" aria-labelledby="college-h" className="mt-12 scroll-mt-6">
        <h2 id="college-h" className="font-display text-2xl font-bold" style={{ borderLeft: "8px solid #0F9D58", paddingLeft: 12 }}>For colleges</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div className="card p-5">
            <p className="font-display text-xl font-bold">{im.title}</p>
            <p className="mt-1">
              {im.days!.min}–{im.days!.max} days in {im.city}, for groups of {im.minCohort}+ students, from ₹
              {im.fee.status === "paid" && im.fee.ratePerStudentDay?.toLocaleString("en-IN")} per student per day.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/programmes/immersion?door=college" className="btn btn-dark">See what it takes →</Link>
              <a href={OFFICIAL.immersion} className="btn" target="_blank" rel="noopener noreferrer">Official proposal page</a>
            </div>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-ink p-5">
            <p className="font-semibold">Other programmes on campus</p>
            <p className="mt-1 text-sm">Fluency coaching, wellness circles and theatre run for individuals today. Ask the team about a campus version.</p>
            <a href={`https://wa.me/${OFFICIAL.teamWhatsAppNumber}`} className="btn mt-3" target="_blank" rel="noopener noreferrer">Ask the team on WhatsApp</a>
          </div>
        </div>
      </section>

      <section id="brand" aria-labelledby="brand-h" className="mt-14 scroll-mt-6">
        <h2 id="brand-h" className="font-display text-2xl font-bold" style={{ borderLeft: "8px solid #E8930C", paddingLeft: 12 }}>For brands</h2>
        <p className="mt-2 max-w-2xl">Pick a programme and a contribution. You get a message you can edit, copy, or open in WhatsApp. Nothing is sent from this site.</p>
        <div className="mt-4 max-w-2xl"><PartnerDraft purpose="brand" list={CATALOGUE} /></div>
      </section>

      <section id="club" aria-labelledby="club-h" className="mt-14 scroll-mt-6">
        <h2 id="club-h" className="font-display text-2xl font-bold" style={{ borderLeft: "8px solid #EF4D5A", paddingLeft: 12 }}>For clubs and communities</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <div className="card p-5">
              <p className="font-semibold">Attend an event</p>
              <p className="mt-1 text-sm">No upcoming date is confirmed. Community challenges are listed on the events page.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/events" className="btn">Community challenges</Link>
                <a href={OFFICIAL.announcements} className="btn" target="_blank" rel="noopener noreferrer">Official announcements</a>
              </div>
            </div>
            <div className="card p-5">
              <p className="font-semibold">Start a chapter</p>
              <p className="mt-1 text-sm">InteractUp&apos;s own &ldquo;Partner / Start a Chapter&rdquo; form.</p>
              <a href={OFFICIAL.forms.connectCircle} className="btn mt-3" target="_blank" rel="noopener noreferrer">Open the official form</a>
            </div>
          </div>
          <div>
            <p className="font-semibold">Propose a collaboration</p>
            <div className="mt-2"><PartnerDraft purpose="club" list={CATALOGUE} /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
