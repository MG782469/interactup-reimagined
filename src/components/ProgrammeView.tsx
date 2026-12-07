"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DOORS, type Door, type Programme } from "@/content/schema";
import { DoorSwitch } from "./DoorSwitch";
import { DOOR_META, STORAGE_KEY, isDoor, resolveDoor } from "@/lib/door";
import { DraftComposer } from "./DraftComposer";
import { Estimator } from "./Estimator";
import { FeeLabel } from "./FeeLabel";
import { ShareWithFaculty, exampleEstimate, useFacultyShare } from "./ShareWithFaculty";
import { inr } from "@/lib/estimate";
import { morph } from "@/lib/motion";
import { SaveButton } from "./SaveButton";
import { CADENCE } from "@/lib/labels";
import { useLang, useT } from "@/lib/i18n";

export { CADENCE };

export function ProgrammeView({ programme: p }: { programme: Programme }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [saved, setSaved] = useState<string | null>(null);
  const [clubChoice, setClubChoice] = useState<"attend" | "propose" | null>(null);
  const shareApi = useFacultyShare(p);

  useEffect(() => {
    let value: string | null = null;
    try {
      value = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage blocked: stay neutral */
    }
    setSaved(value);
    // Put the saved door into this history entry, so Back after a switch returns to it.
    if (!params.get("door") && isDoor(value)) router.replace(`${pathname}?door=${value}`, { scroll: false });
    // Run once on arrival only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const urlDoor = params.get("door");
  const [pending, setPending] = useState<Door | null>(null);
  useEffect(() => setPending(null), [urlDoor]);
  const resolved = resolveDoor(urlDoor, saved);
  const door = pending ?? resolved.door;
  const invalidUrlDoor = pending ? false : resolved.invalidUrlDoor;

  function choose(d: Door) {
    try {
      localStorage.setItem(STORAGE_KEY, d);
    } catch {}
    morph(() => {
      setSaved(d);
      setPending(d);
    });
    router.push(`${pathname}?door=${d}`, { scroll: false });
  }

  return (
    <div className="pb-28 md:pb-0">
      {/* Stable part: never changes between doors */}
      <div className="mx-auto max-w-5xl px-4 pt-6">
        <p className="eyebrow text-muted">
          {p.city ? `${p.city} · ` : ""}
          {p.commitment ?? CADENCE[p.cadence]}
          {p.inviteOnly ? " · Invite-only" : ""}
        </p>
        <h1 className="mt-1 font-display text-3xl leading-tight font-bold text-balance md:text-5xl">{p.title}</h1>
        <p className="mt-2 max-w-2xl text-lg">{p.tagline}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FeeLabel fee={p.fee} />
          {p.groupSize && <span className="text-sm text-muted">{p.groupSize}</span>}
          <SaveButton id={p.id} title={p.title} className="ml-auto !min-h-9 !py-1" />
        </div>

        <div className="mt-5 max-w-md">
          <DoorSwitch door={door} onChoose={choose} />
          {invalidUrlDoor && (
            <p className="mt-2 text-sm" role="status">
              That link asked for a view that doesn&apos;t exist, so we&apos;re showing {door ? `the ${DOOR_META[door].label} view` : "the general view"}.
            </p>
          )}
        </div>
      </div>

      {/* Changing part: only this block changes, and takes on the door's colour */}
      <div
        className="door-wash mt-6 pt-6 pb-10"
        style={{ "--accent": door ? DOOR_META[door].color : "#121212" } as React.CSSProperties}
      >
      <div key={door ?? "none"} className="door-details mx-auto max-w-5xl px-4">
        {door === null && <Neutral p={p} choose={choose} />}
        {door === "student" && <StudentView p={p} shareApi={shareApi} />}
        {door === "college" && <CollegeView p={p} />}
        {door === "brand" && (
          <Split left={<Audience p={p} />} right={<DraftComposer purpose="brand" programme={p.title} ideas={p.partnerIdeas} />} />
        )}
        {door === "community" && <ClubView p={p} choice={clubChoice} setChoice={setClubChoice} />}
      </div>
      </div>

      {door && <StickyAction p={p} door={door} clubChoice={clubChoice} shareApi={shareApi} />}
    </div>
  );
}

function Split({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return <div className="stagger grid gap-6 md:grid-cols-2">{left}{right}</div>;
}

function Neutral({ p, choose }: { p: Programme; choose: (d: Door) => void }) {
  const t = useT();
  return (
    <div className="stagger grid gap-6 md:grid-cols-2">
      <Highlights p={p} />
      <div className="card p-4">
        <h2 className="font-display text-xl font-bold">{t("Pick a view to see your next step")}</h2>
        <ul className="mt-3 space-y-2">
          {DOORS.map((d) => (
            <li key={d}>
              <button type="button" onClick={() => choose(d)} className="btn w-full !justify-start" style={{ borderLeft: `8px solid ${DOOR_META[d].color}` }}>
                {t(DOOR_META[d].ask)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Highlights({ p, title = "What you will do" }: { p: Programme; title?: string }) {
  const t = useT();
  return (
    <section aria-label={t(title)}>
      <h2 className="eyebrow">{t(title)}</h2>
      <ul className="stagger mt-2 grid gap-2 sm:grid-cols-2">
        {p.highlights.map((h) => (
          <li key={h.name} className="rounded-xl border-2 border-ink bg-white p-3">
            <p className="font-semibold">{h.name}</p>
            <p className="text-sm text-muted">{h.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StudentView({ p, shareApi }: { p: Programme; shareApi: ReturnType<typeof useFacultyShare> }) {
  const a = p.actions.student;
  const t = useT();
  const hi = useLang() === "hi";
  const ex = exampleEstimate(p);
  return (
    <>
    {a.kind === "share" && (
      <section aria-labelledby="send-prof-h" className="card mb-6 p-4">
        <h2 id="send-prof-h" className="font-display text-xl font-bold">{t("Like it? Send it to your professor")}</h2>
        <p className="mt-1 text-sm">
          {hi
            ? `कॉलेज इसे ${p.minCohort}+ स्टूडेंट्स के ग्रुप के लिए बुक करते हैं, इसलिए आप अकेले नहीं जुड़ सकते। आपके प्रोफ़ेसर को एक छोटा सार मिलेगा: अवधि, ग्रुप साइज़, ख़र्च${ex ? ` (जैसे ${ex.students} स्टूडेंट्स × ${ex.days} दिन = ${inr(ex.total)})` : ""} और आधिकारिक प्रपोज़ल फ़ॉर्म।`
            : `Colleges book this for groups of ${p.minCohort}+ students, so you can't join alone. Your professor gets a short summary: duration, group size, cost${ex ? ` (for example, ${ex.students} students × ${ex.days} days = ${inr(ex.total)})` : ""} and the official proposal form.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-dark" onClick={shareApi.share}>{t("Send to your professor →")}</button>
          <a className="btn" href="#share">{t("See what they'll get")}</a>
        </div>
        {/* Shown here too; the share panel's own status line announces it to screen readers. */}
        {shareApi.status && <p aria-hidden="true" className="mt-2 text-sm">{t(shareApi.status)}</p>}
      </section>
    )}
    <Split
      left={<Highlights p={p} />}
      right={
        a.kind === "share" ? (
          <div className="space-y-3">
            <ShareWithFaculty programme={p} shareApi={shareApi} />
          </div>
        ) : a.kind === "link" ? (
          <div className="card p-4">
            <p className="eyebrow">{t("Your next step")}</p>
            <p className="mt-2 text-sm">{t("Applications go to InteractUp's official form.")}</p>
            <a className="btn btn-dark mt-3" href={a.href} target="_blank" rel="noopener noreferrer">
              {a.label} →
            </a>
          </div>
        ) : null
      }
    />
    </>
  );
}

function CollegeView({ p }: { p: Programme }) {
  const a = p.actions.college;
  const t = useT();
  const hi = useLang() === "hi";
  const rate = p.fee.status === "paid" ? p.fee.ratePerStudentDay : undefined;
  const facts: [string, string][] = [];
  if (p.days) facts.push([`${p.days.min}–${p.days.max} ${hi ? "दिन" : "days"}`, t("flexible duration")]);
  if (p.minCohort) facts.push([`${p.minCohort}+ ${hi ? "स्टूडेंट्स" : "students"}`, t("per group")]);
  const ex = exampleEstimate(p);
  if (rate) facts.push([hi ? `₹${rate.toLocaleString("en-IN")} से` : `From ₹${rate.toLocaleString("en-IN")}`, t("per student per day")]);
  if (p.included) facts.push([t("Included"), p.included.join(", ")]);
  if (!p.days && p.groupSize) facts.push([p.groupSize, t("how groups run today")]);

  return (
    <Split
      left={
        <div>
          {ex && (
            <a href="#estimate" className="mb-4 block rounded-xl border-2 border-ink bg-white p-3 shadow-hard-sm">
              <span className="eyebrow">{t("Example cost")}</span>
              <span className="mt-1 block font-display text-2xl font-bold">
                {hi ? `${ex.students} स्टूडेंट्स, ${ex.days} दिन: ${inr(ex.total)}` : `${ex.students} students, ${ex.days} days: ${inr(ex.total)}`}
              </span>
              <span className="text-sm text-muted">{t("A starting estimate. Change the numbers below ↓")}</span>
            </a>
          )}
          <h2 className="eyebrow">{t("What it takes")}</h2>
          <dl className="stagger mt-2 grid grid-cols-2 gap-2">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-xl border-2 border-ink bg-white p-3">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-sm text-muted">{v}</dd>
              </div>
            ))}
          </dl>
          {a.kind === "link" && (
            <a className="btn btn-dark mt-4" href={a.href} target="_blank" rel="noopener noreferrer">
              {a.label} →
            </a>
          )}
          {p.entry === "cohort" && (
            <p className="mt-2 text-sm text-muted">{t("The official page has the “Request proposal” form.")}</p>
          )}
        </div>
      }
      right={
        p.entry === "cohort" && p.days && p.minCohort && rate ? (
          <Estimator limits={{ minCohort: p.minCohort, minDays: p.days.min, maxDays: p.days.max, rate }} briefHref={`/programmes/${p.id}/brief`} />
        ) : (
          <Highlights p={p} title="What your students would do" />
        )
      }
    />
  );
}

function Audience({ p }: { p: Programme }) {
  const t = useT();
  return (
    <div className="space-y-4">
      <section>
        <h2 className="eyebrow">{t("Who takes part")}</h2>
        <p className="mt-2">{p.audience}</p>
      </section>
      <Highlights p={p} title="Formats you could be part of" />
    </div>
  );
}

function ClubView({ p, choice, setChoice }: { p: Programme; choice: "attend" | "propose" | null; setChoice: (c: "attend" | "propose") => void }) {
  const attend = p.actions.community.attend;
  const t = useT();
  return (
    <div className="stagger grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <section className="card p-4">
          <h2 className="eyebrow">{t("Upcoming dates")}</h2>
          <p className="mt-2">{t("No upcoming date is confirmed.")}</p>
          <a className="mt-1 inline-block text-sm underline" href={attend.href} target="_blank" rel="noopener noreferrer">
            {t("View official announcements")}
          </a>
        </section>
        <div role="group" aria-label={t("Choose what you want to do")} className="grid gap-2 sm:grid-cols-2">
          <button type="button" aria-pressed={choice === "attend"} className="btn" onClick={() => setChoice("attend")}>
            {t("Attend an event")}
          </button>
          <button type="button" aria-pressed={choice === "propose"} className="btn" onClick={() => setChoice("propose")}>
            {t("Propose a collaboration")}
          </button>
        </div>
      </div>
      <div>
        {choice === "attend" && (
          <div className="card p-4">
            <p className="text-sm">{t("Events and sign-ups are announced on InteractUp's official channels.")}</p>
            <a className="btn btn-dark mt-3" href={attend.href} target="_blank" rel="noopener noreferrer">
              {attend.label} →
            </a>
          </div>
        )}
        {choice === "propose" && <DraftComposer purpose="club" programme={p.title} ideas={p.clubIdeas} />}
        {choice === null && <p className="text-sm text-muted">{t("Attending and proposing go to different places, so pick one.")}</p>}
      </div>
    </div>
  );
}

function StickyAction({
  p,
  door,
  clubChoice,
  shareApi,
}: {
  p: Programme;
  door: Door;
  clubChoice: "attend" | "propose" | null;
  shareApi: ReturnType<typeof useFacultyShare>;
}) {
  const cls = "btn btn-dark w-full !text-base";
  const t = useT();
  let el: React.ReactNode = null;
  const a = door === "student" ? p.actions.student : door === "college" ? p.actions.college : null;

  if (a?.kind === "share")
    el = <button type="button" className={cls} onClick={shareApi.share}>{t("Share with faculty →")}</button>;
  else if (a?.kind === "link")
    el = <a className={cls} href={a.href} target="_blank" rel="noopener noreferrer">{a.label} →</a>;
  else if (door === "brand") el = <a className={cls} href="#draft">{t("Draft an enquiry →")}</a>;
  else if (door === "community" && clubChoice === "propose") el = <a className={cls} href="#draft">{t("Draft a proposal →")}</a>;
  else if (door === "community" && clubChoice === "attend")
    el = <a className={cls} href={p.actions.community.attend.href} target="_blank" rel="noopener noreferrer">{p.actions.community.attend.label} →</a>;

  if (!el) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-cream p-3 md:hidden">
      {el}
      {shareApi.status && door === "student" && (
        <p aria-hidden="true" className="mt-1 text-center text-xs">{t(shareApi.status)}</p>
      )}
    </div>
  );
}
