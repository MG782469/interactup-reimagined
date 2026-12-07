"use client";

import Link from "next/link";
import { useState } from "react";
import { DOORS, type Door, type Programme } from "@/content/schema";
import { DOOR_META } from "@/lib/door";
import { DoorSwitch } from "./DoorSwitch";
import { morph } from "@/lib/motion";
import { useLang, useT } from "@/lib/i18n";

const START: Record<Door, string> = {
  student: "/circle",
  college: "/programmes/immersion?door=college",
  brand: "/partner#brand",
  community: "/partner#club",
};

const WHO: Record<Door, string> = { student: "a student", college: "a college", brand: "a brand", community: "a club" };
const WHO_HI: Record<Door, string> = { student: "स्टूडेंट", college: "कॉलेज", brand: "ब्रांड", community: "क्लब" };

/** Hero headline plus the four doors. Pointing at a door rewrites the headline in its colour. */
export function HeroDoors() {
  const [hover, setHover] = useState<Door | null>(null);
  const lang = useLang();
  const t = useT();
  const word = (
    <span
      className="inline-block rounded-md px-1.5 transition-colors duration-300"
      style={{ background: hover ? DOOR_META[hover].color : "#E8930C", color: hover ? DOOR_META[hover].onColor : "#121212" }}
    >
      {lang === "hi" ? (hover ? WHO_HI[hover] : "हर पूछने वाले") : hover ? WHO[hover] : "whoever"}
    </span>
  );
  return (
    <>
      <h1 className="mt-2 max-w-3xl font-display text-4xl leading-[1.2] font-bold text-balance md:text-6xl">
        {lang === "hi" ? (
          <>
            <span className="sr-only">वही प्रोग्राम, हर पूछने वाले के लिए अलग तरह से समझाए गए।</span>
            <span aria-hidden="true">
              वही प्रोग्राम, समझाए गए {word} के लिए।
            </span>
          </>
        ) : (
          <>
            <span className="sr-only">The same programmes, explained for whoever is asking.</span>
            <span aria-hidden="true">
              The same programmes, explained for {word} {hover ? "." : "is asking."}
            </span>
          </>
        )}
      </h1>
      <p className="mt-4 max-w-2xl text-lg">
        {t("Students see what they will do. Colleges see what it takes. Brands and clubs see where they fit. Find a programme, share it with faculty, or contact InteractUp through its official channels.")}
      </p>

      <section aria-labelledby="doors-h" className="mt-10">
        <h2 id="doors-h" className="font-display text-2xl font-bold">
          {t("What brings you here?")} <span className="text-base font-normal text-muted">{t("(optional)")}</span>
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2" onMouseLeave={() => setHover(null)}>
          {DOORS.map((d, i) => (
            <li key={d}>
              <Link
                href={START[d]}
                onMouseEnter={() => setHover(d)}
                onFocus={() => setHover(d)}
                onBlur={() => setHover(null)}
                className="card group flex min-h-24 items-center gap-4 p-4 transition-transform hover:-translate-y-0.5"
                style={{ "--door": DOOR_META[d].color, "--delay": `${300 + i * 140}ms` } as React.CSSProperties}
              >
                {/* A small 3D door that swings open when you point at it */}
                <span aria-hidden="true" className="door3d">
                  <span className="door-frame block">
                    <span className="door-leaf block" />
                  </span>
                </span>
                <span className="flex-1">
                  <span className="text-xs font-bold tracking-widest uppercase">{t(DOOR_META[d].label)}</span>
                  <span className="mt-1 block text-lg font-semibold">{t(DOOR_META[d].ask)}</span>
                </span>
                <span aria-hidden="true" className="text-2xl transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          {t("Or skip this and")}{" "}
          <Link href="/programmes" className="underline">
            {t("browse all programmes")}
          </Link>
          .
        </p>
      </section>
    </>
  );
}

/** One real programme, four doors: the core idea in ten seconds. */
export function DoorDemo({ p }: { p: Programme }) {
  const [door, setDoor] = useState<Door>("student");
  const t = useT();
  const hi = useLang() === "hi";
  const rate = p.fee.status === "paid" ? p.fee.ratePerStudentDay : undefined;
  // Each button goes straight to where that action happens on the programme page.
  const href: Record<Door, string> = {
    student: `/programmes/${p.id}?door=student${p.entry === "cohort" ? "#share" : ""}`,
    college: `/programmes/${p.id}?door=college`,
    brand: `/programmes/${p.id}?door=brand#draft`,
    community: `/programmes/${p.id}?door=community`,
  };
  const view: Record<Door, { lead: string; facts: string[]; action: string }> = {
    student: {
      lead: "What you will do",
      facts: p.highlights.slice(0, 3).map((h) => h.name),
      action: p.entry === "cohort" ? "Share with faculty" : "Apply",
    },
    college: {
      lead: "What it takes",
      facts: [
        p.days ? `${p.days.min}–${p.days.max} ${hi ? "दिन" : "days"}` : "",
        p.minCohort ? `${p.minCohort}+ ${hi ? "स्टूडेंट्स" : "students"}` : "",
        rate ? (hi ? `₹${rate.toLocaleString("en-IN")}/स्टूडेंट/दिन से` : `from ₹${rate.toLocaleString("en-IN")}/student/day`) : "",
      ].filter(Boolean),
      action: "View official programme",
    },
    brand: { lead: "Where you fit", facts: p.partnerIdeas.slice(0, 2), action: "Draft an enquiry" },
    community: { lead: "Next dates", facts: [t("No upcoming date is confirmed")], action: "Attend or propose" },
  };
  const v = view[door];
  return (
    <section aria-labelledby="demo-h" className="card overflow-hidden">
      <div className="p-4 pb-3">
        <h2 id="demo-h" className="eyebrow">
          {t("Try it: one programme, four doors")}
        </h2>
        <p className="mt-1 font-display text-xl font-bold">{p.title}</p>
        <div className="mt-3">
          <DoorSwitch door={door} onChoose={(d) => morph(() => setDoor(d))} label="See it as" />
        </div>
      </div>
      <div className="door-wash door-details p-4" style={{ "--accent": DOOR_META[door].color } as React.CSSProperties}>
        <div key={door} className="stagger" aria-live="polite">
          <p className="eyebrow text-muted">{t(v.lead)}</p>
          <ul className="stagger mt-2 flex flex-wrap gap-2">
            {v.facts.map((f) => (
              <li key={f} className="rounded-xl border-2 border-ink bg-white px-3 py-1.5 text-sm font-semibold">
                {f}
              </li>
            ))}
          </ul>
          <Link href={href[door]} className="btn btn-dark mt-4">
            {t(v.action)} →
          </Link>
        </div>
      </div>
    </section>
  );
}
