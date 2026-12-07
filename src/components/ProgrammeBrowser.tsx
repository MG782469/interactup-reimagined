"use client";

import Link from "next/link";
import { useState } from "react";
import type { Door, Programme } from "@/content/schema";
import { FeeLabel } from "./FeeLabel";
import { SaveButton } from "./SaveButton";
import { CADENCE } from "@/lib/labels";

type Cost = "all" | "free" | "paid" | "unknown";
type Who = "all" | "individual" | "cohort";
type When = "all" | Programme["cadence"];
const GOAL_LABEL: Record<string, string> = {
  all: "Any goal",
  speaking: "Speaking",
  wellness: "Wellness",
  skills: "Skills",
  career: "Career",
  startup: "Startups",
  networking: "Networking",
  creative: "Creative",
  "social-impact": "Social impact",
  "college-trip": "College programmes",
};

function Chips<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-xs font-bold tracking-widest uppercase text-muted">{label}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => set(v)} className={`btn !min-h-9 !px-3 !py-1 !text-xs ${value === v ? "btn-dark" : ""}`}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProgrammeBrowser({ list, door }: { list: Programme[]; door: Door | null }) {
  const [cost, setCost] = useState<Cost>("all");
  const [who, setWho] = useState<Who>("all");
  const [goal, setGoal] = useState<string>("all");
  const [when, setWhen] = useState<When>("all");
  const cadences = Array.from(new Set(list.map((p) => p.cadence))).filter((c) => c !== "not-stated");
  const goals = ["all", ...Array.from(new Set(list.flatMap((p) => p.goals)))];
  const shown = list.filter(
    (p) => (cost === "all" || p.fee.status === cost) && (who === "all" || p.entry === who) && (goal === "all" || p.goals.includes(goal as never)) && (when === "all" || p.cadence === when),
  );
  const reset = () => { setCost("all"); setWho("all"); setGoal("all"); setWhen("all"); };

  return (
    <>
      <div className="mt-6 grid gap-4 rounded-2xl border-2 border-ink bg-white p-4 md:grid-cols-2 lg:grid-cols-4">
        <Chips label="Cost" value={cost} set={setCost} options={[["all", "All"], ["free", "Free (confirmed)"], ["paid", "Paid"], ["unknown", "Not confirmed"]]} />
        <Chips label="Who joins" value={who} set={setWho} options={[["all", "All"], ["individual", "Individuals"], ["cohort", "College groups"]]} />
        <Chips label="How often" value={when} set={setWhen} options={[["all", "Any"], ...cadences.map((c) => [c, CADENCE[c]] as [When, string])]} />
        <Chips label="Goal" value={goal} set={setGoal} options={goals.map((g) => [g, GOAL_LABEL[g] ?? g] as [string, string])} />
      </div>
      <p role="status" className="mt-3 text-sm text-muted">
        Showing {shown.length} of {list.length}.
      </p>
      {shown.length === 0 ? (
        <div className="card mt-4 p-5">
          <p className="font-semibold">No programme matches these filters.</p>
          <button type="button" className="btn mt-3" onClick={reset}>Clear filters</button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-5 md:grid-cols-2">
          {shown.map((p) => (
            <li key={p.id} className="card flex flex-col p-4">
              <p className="text-xs font-bold tracking-widest uppercase text-muted">
                {p.commitment ?? "Schedule not published"}
                {p.inviteOnly ? " · Invite-only" : ""}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold">{p.title}</h2>
              <p className="mt-1 text-sm">{p.tagline}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <FeeLabel fee={p.fee} />
                {p.cadence !== "not-stated" && (
                  <span className="inline-flex items-center rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-semibold">{CADENCE[p.cadence]}</span>
                )}
                <span className="text-xs text-muted">{p.entry === "cohort" ? "Booked by colleges" : "Join individually"}</span>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Link href={`/programmes/${p.id}${door ? `?door=${door}` : ""}`} className="btn btn-dark">
                  Open programme <span className="sr-only">{p.title}</span> →
                </Link>
                <SaveButton id={p.id} title={p.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
