"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { Programme } from "@/content/schema";
import { GOAL_OPTIONS, findCircle, needsProfile, rhythmChangesResult, type GoalId, type Mode, type Profile, type Rhythm } from "@/lib/finder";
import { FeeLabel } from "./FeeLabel";
import { useLang, useT } from "@/lib/i18n";

type Opt<T extends string> = { value: T; label: string };

function Question<T extends string>({ n, legend, name, options, value, onChange }: { n: number; legend: string; name: string; options: Opt<T>[]; value: T | null; onChange: (v: T) => void }) {
  const t = useT();
  return (
    <fieldset className="fade-in">
      <legend className="font-display text-lg font-bold">
        <span className="mr-2 inline-grid size-7 place-items-center rounded-full bg-ink text-sm text-cream">{n}</span>
        {t(legend)}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label key={o.value} className={`btn cursor-pointer has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-student ${checked ? "btn-dark" : ""}`}>
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              {t(o.label)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function CircleFinder({ catalogue }: { catalogue: Programme[] }) {
  const id = useId();
  const top = useRef<HTMLDivElement>(null);
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [rhythm, setRhythm] = useState<Rhythm | null>(null);
  const [fee, setFee] = useState<"any" | "free" | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const lang = useLang();
  const t = useT();

  const isCollegeGoal = goal === "college";
  const effectiveMode: Mode | null = isCollegeGoal ? "college" : mode;
  const askProfile = goal && effectiveMode ? needsProfile({ goal, mode: effectiveMode }, catalogue) : false;
  const profileReady = Boolean(goal && effectiveMode && (!askProfile || profile));
  const askRhythm = profileReady
    ? rhythmChangesResult({ goal: goal!, mode: effectiveMode!, profile: askProfile ? profile! : undefined }, catalogue)
    : false;
  const rhythmAnswer: Rhythm | null = askRhythm ? rhythm : "any";
  const done = profileReady && rhythmAnswer && fee;
  const result = done
    ? findCircle({ goal: goal!, mode: effectiveMode!, rhythm: rhythmAnswer!, freeOnly: fee === "free", profile: askProfile ? profile! : undefined, lang }, catalogue)
    : null;

  function reset() {
    setGoal(null); setMode(null); setRhythm(null); setFee(null); setProfile(null); setCopied(null);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function sendToFriend(p: Programme) {
    const url = `${window.location.origin}/programmes/${p.id}`;
    try {
      if (typeof navigator.share === "function") await navigator.share({ title: p.title, url });
      else await navigator.clipboard.writeText(url);
      setCopied(p.id);
    } catch {
      setCopied(null);
    }
  }

  let n = 1;
  return (
    <div ref={top} className="scroll-mt-4">
      <form className="space-y-7" onSubmit={(e) => e.preventDefault()} aria-describedby={`${id}-hint`}>
        <p id={`${id}-hint`} className="text-sm text-muted">{t("Your answers stay on this page. Nothing is sent or saved.")}</p>
        <Question n={n++} legend="What do you want most right now?" name={`${id}-goal`} value={goal} onChange={(v) => { setGoal(v); setProfile(null); }}
          options={GOAL_OPTIONS.map((g) => ({ value: g.id, label: g.label }))} />
        {goal && !isCollegeGoal && (
          <Question n={n++} legend="Who is it for?" name={`${id}-mode`} value={mode} onChange={setMode}
            options={[{ value: "myself", label: "I'll join myself" }, { value: "college", label: "Something for my college or class" }]} />
        )}
        {goal && effectiveMode && askProfile && (
          <Question n={n++} legend="Which describes you?" name={`${id}-profile`} value={profile} onChange={setProfile}
            options={[{ value: "student", label: "Student (not MBA or CA)" }, { value: "mba-ca", label: "MBA or CA student or professional" }, { value: "working", label: "Working professional" }]} />
        )}
        {profileReady && askRhythm && (
          <Question n={n++} legend="How often can you show up?" name={`${id}-rhythm`} value={rhythm} onChange={setRhythm}
            options={[{ value: "weekly", label: "Weekly" }, { value: "bi-weekly", label: "Every two weeks" }, { value: "weekends", label: "Weekends" }, { value: "any", label: "Doesn't matter" }]} />
        )}
        {profileReady && rhythmAnswer && (
          <Question n={n++} legend="Cost" name={`${id}-fee`} value={fee} onChange={setFee}
            options={[{ value: "any", label: "Any" }, { value: "free", label: "Free only" }]} />
        )}
      </form>

      <section aria-live="polite" aria-label={t("Your results")} className="mt-10">
        {result && (
          <div className="fade-in">
            <h2 className="font-display text-2xl font-bold">
              {t(result.matches.length === 0 ? "No match, honestly" : result.matches.length === 1 ? "Your best fit" : result.tie ? "Two equally good fits" : "Your best fit, and one more")}
            </h2>
            {result.matches.length === 0 ? (
              <div className="card mt-4 p-5">
                <p className="text-lg font-semibold">{result.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-dark" onClick={reset}>{t("Edit answers")}</button>
                  <Link href="/programmes" className="btn">{t("Browse all programmes")}</Link>
                </div>
              </div>
            ) : (
              <ul className={`stagger mt-4 grid gap-5 ${result.matches.length === 2 ? "md:grid-cols-2" : ""}`}>
                {result.matches.map((m, i) => {
                  const a = m.programme.actions.student;
                  return (
                    <li key={m.programme.id} className="card flex flex-col p-5">
                      <p className="eyebrow text-muted">{t(i === 0 ? (m.fit === "strong" ? "Strong fit" : "Closest fit") : result.tie ? "Equally good" : "Also worth a look")}</p>
                      <h3 className="mt-1 font-display text-xl font-bold">{m.programme.title}</h3>
                      <div className="mt-2"><FeeLabel fee={m.programme.fee} /></div>
                      <p className="mt-3 text-sm font-semibold">{t("Why this fits you")}</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                        {m.reasons.map((r) => <li key={r}>{r}</li>)}
                      </ul>
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        {effectiveMode === "college" ? (
                          <Link className="btn btn-dark" href={`/programmes/${m.programme.id}?door=college`}>{t("See the College view →")}</Link>
                        ) : a.kind === "link" ? (
                          <a className="btn btn-dark" href={a.href} target="_blank" rel="noopener noreferrer">{a.label} →</a>
                        ) : (
                          <Link className="btn btn-dark" href={`/programmes/${m.programme.id}?door=student`}>{t("Open programme →")}</Link>
                        )}
                        <Link className="btn" href={`/programmes/${m.programme.id}`}>{t("Details")}</Link>
                        <button type="button" className="btn" onClick={() => sendToFriend(m.programme)}>{t("Send to a friend")}</button>
                      </div>
                      {copied === m.programme.id && <p role="status" className="mt-2 text-sm">{t("Programme link ready to send (your answers are not included).")}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
            {result.matches.length > 0 && (
              <p className="mt-4 text-sm">
                <button type="button" className="underline" onClick={reset}>{t("Edit answers")}</button> {t("or")}{" "}
                <Link href="/programmes" className="underline">{t("browse all programmes")}</Link>.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
