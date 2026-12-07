"use client";

import { useEffect, useRef, useState } from "react";
import type { Programme } from "@/content/schema";
import { Tilt } from "./Tilt";
import { useT } from "@/lib/i18n";
import { estimateCost, inr } from "@/lib/estimate";

/** The worked example a professor asks for first: 30 students for 3 days, within the programme's limits. */
export function exampleEstimate(p: Programme) {
  if (p.entry !== "cohort" || !p.days || !p.minCohort || p.fee.status !== "paid" || !p.fee.ratePerStudentDay) return null;
  const students = Math.max(30, p.minCohort);
  const days = Math.min(Math.max(3, p.days.min), p.days.max);
  const e = estimateCost(
    { students, days },
    { minCohort: p.minCohort, minDays: p.days.min, maxDays: p.days.max, rate: p.fee.ratePerStudentDay },
  );
  return e.ok ? { ...e, students, days } : null;
}

/** One-paragraph summary for the professor: the facts they decide on, then the link. */
export function facultySummary(p: Programme) {
  const parts: string[] = [];
  if (p.days) parts.push(`${p.days.min}–${p.days.max} days${p.city ? ` in ${p.city}` : ""}`);
  if (p.minCohort) parts.push(`groups of ${p.minCohort}+ students`);
  if (p.fee.status === "paid" && p.fee.ratePerStudentDay) parts.push(`from ${inr(p.fee.ratePerStudentDay)} per student per day`);
  const ex = exampleEstimate(p);
  return `${p.title} (InteractUp), for our college: ${parts.join(", ")}.${ex ? ` For example, ${ex.formula}.` : ""} Details and the official proposal form:`;
}

export function facultyPath(programmeId: string) {
  return `/programmes/${programmeId}?door=college`;
}

/** Shares the College view of a cohort programme. Says only what actually happened. */
export function useFacultyShare(p: Programme) {
  const [link, setLink] = useState(facultyPath(p.id));
  const [status, setStatus] = useState("");
  useEffect(() => setLink(`${window.location.origin}${facultyPath(p.id)}`), [p.id]);

  const text = facultySummary(p);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Link copied. Paste it into a message to your professor.");
    } catch {
      setStatus("Couldn't copy automatically. Select the link in the box and copy it.");
    }
  }

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: p.title, text, url: link });
        setStatus("Share sheet closed.");
      } catch {
        setStatus("Sharing was cancelled. You can still copy the link below.");
      }
    } else {
      await copy();
    }
  }

  return { link, status, share, copy, text };
}

export function ShareWithFaculty({ programme: p, shareApi }: { programme: Programme; shareApi: ReturnType<typeof useFacultyShare> }) {
  const { link, status, share, copy, text } = shareApi;
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const t = useT();

  // Arriving from "Share with faculty" elsewhere (link ends in #share): bring the share panel into view and focus it.
  useEffect(() => {
    if (window.location.hash !== "#share") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section id="share" aria-labelledby="share-h" className="card scroll-mt-4 bg-cream p-4">
      <h3 id="share-h" ref={heading} tabIndex={-1} className="eyebrow scroll-mt-4 focus:outline-none">
        {t("Share with faculty · your professor will see")}
      </h3>
      {/* Phone mock-up: the link card as it arrives in a chat */}
      <Tilt className="mx-auto mt-4 w-full max-w-[280px]">
      <figure className="rounded-[2rem] border-[3px] border-ink bg-ink p-2 shadow-hard">
        <div className="rounded-[1.5rem] bg-[#ece5dd] p-3">
          <p className="text-center text-[10px] text-[#121212]/60">{t("Your message to your professor")}</p>
          <div className="mt-2 ml-auto w-[88%] overflow-hidden rounded-xl rounded-tr-sm bg-[#dcf8c6] text-[#121212] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- the generated preview image itself */}
            <img src={`/og/${p.id}?door=college`} alt="" width={1200} height={630} className="block aspect-[1200/630] w-full border-b border-ink/10 bg-cream" />
            <div className="bg-black/5 px-2 py-1.5">
              <p className="text-[11px] leading-tight font-semibold">{p.title} · Faculty view</p>
              <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-[#121212]/70">
                {p.days && `${p.days.min}–${p.days.max} days`}
                {p.minCohort && `, ${p.minCohort}+ students`}
                {p.fee.status === "paid" && p.fee.ratePerStudentDay && `, from ₹${p.fee.ratePerStudentDay.toLocaleString("en-IN")} per student per day`}
                . Official proposal page included.
              </p>
              <p className="mt-0.5 truncate text-[10px] text-[#121212]/70">{link.replace(/^https?:\/\//, "").split("/")[0]}</p>
            </div>
            <p className="px-2 py-1.5 text-[11px] break-all text-[#0b6bcb]">{link}</p>
          </div>
        </div>
        <figcaption className="sr-only">Preview of the shared link: {p.title}, Faculty view, with duration, group size and cost.</figcaption>
      </figure>
      </Tilt>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-dark" onClick={share}>
          {t("Share…")}
        </button>
        <button type="button" className="btn" onClick={copy}>
          {t("Copy faculty link")}
        </button>
        <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
      </div>
      <label className="mt-3 block text-sm font-semibold" htmlFor="faculty-link">
        {t("Faculty link")}
      </label>
      <input
        id="faculty-link"
        ref={input}
        readOnly
        value={link}
        onFocus={() => input.current?.select()}
        className="field mt-1 font-mono text-sm"
      />
      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">
        {t(status)}
      </p>
    </section>
  );
}
