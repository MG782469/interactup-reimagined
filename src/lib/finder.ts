import type { Goal, Programme } from "@/content/schema";
import { HI_GOAL, type Lang } from "./i18n-words";

export const GOAL_OPTIONS = [
  { id: "speak", label: "Speak with confidence", goal: "speaking" },
  { id: "friends", label: "Find supportive friends", goal: "wellness" },
  { id: "skills", label: "Learn hard skills from peers", goal: "skills" },
  { id: "career", label: "Grow my career profile", goal: "career" },
  { id: "startup", label: "Start or build something", goal: "startup" },
  { id: "network", label: "Meet people in my field", goal: "networking" },
  { id: "create", label: "Write, act or create", goal: "creative" },
  { id: "giveback", label: "Give back to my community", goal: "social-impact" },
  { id: "college", label: "Bring a programme to my college", goal: "college-trip" },
] as const satisfies readonly { id: string; label: string; goal: Goal }[];

export type GoalId = (typeof GOAL_OPTIONS)[number]["id"];
export type Mode = "myself" | "college";
export type Rhythm = "weekly" | "bi-weekly" | "weekends" | "any";
export type Profile = "student" | "mba-ca" | "working";

export type Answers = { goal: GoalId; mode: Mode; rhythm: Rhythm; freeOnly: boolean; profile?: Profile; lang?: Lang };

export type Match = { programme: Programme; score: number; fit: "strong" | "partial"; reasons: string[] };
export type Excluded = { paid: number; feeUnknown: number; cohort: number; profile: number };
export type FinderResult = { matches: Match[]; excluded: Excluded; message?: string; tie: boolean };

const goalOf = (id: GoalId) => GOAL_OPTIONS.find((g) => g.id === id)!;

const RHYTHM_TEXT: Record<Exclude<Rhythm, "any">, string> = {
  weekly: "can meet weekly",
  "bi-weekly": "prefer every two weeks",
  weekends: "prefer weekends",
};
const RHYTHM_HI: Record<Exclude<Rhythm, "any">, string> = {
  weekly: "हर हफ़्ते मिल सकते हैं",
  "bi-weekly": "हर दो हफ़्ते में मिलना चाहते हैं",
  weekends: "वीकेंड पर मिलना चाहते हैं",
};

/** Reason wording in each language. The logic is the same; only the words differ. */
const WORDS = {
  en: {
    cohort: (n?: number) => `Your college can book this programme for a group of ${n} or more students.`,
    primary: (g: string) => `Built for people who want to ${g}.`,
    partial: (g: string) => `Helps with “${g}”, though it isn't its main focus.`,
    campus: "Runs for individuals today; ask the team about a campus version.",
    rhythm: (r: Exclude<Rhythm, "any">, c: string) => `You ${RHYTHM_TEXT[r]}; it runs ${c.toLowerCase()}.`,
    schedule: (c?: string) => `Schedule: ${c ?? "not published"}.`,
    free: "Free, confirmed on InteractUp's own finder.",
    invite: "Invite-only: you apply for an invitation.",
    mba: "Only for MBA and CA students and professionals.",
    working: "Only for working professionals.",
    groups: (g: string) => `Groups: ${g}.`,
  },
  hi: {
    cohort: (n?: number) => `आपका कॉलेज ${n} या उससे ज़्यादा स्टूडेंट्स के ग्रुप के लिए यह प्रोग्राम बुक कर सकता है।`,
    primary: (g: string) => `उन लोगों के लिए बना है जिनका लक्ष्य है: ${g}।`,
    partial: (g: string) => `“${g}” में मदद करता है, हालाँकि यह इसका मुख्य फ़ोकस नहीं है।`,
    campus: "अभी यह अकेले जुड़ने वालों के लिए चलता है; कैंपस वर्ज़न के बारे में टीम से पूछें।",
    rhythm: (r: Exclude<Rhythm, "any">, c: string) => `आप ${RHYTHM_HI[r]}; यह चलता है: ${c}।`,
    schedule: (c?: string) => `शेड्यूल: ${c ?? "प्रकाशित नहीं"}।`,
    free: "फ़्री, InteractUp के अपने फ़ाइंडर पर इसकी पुष्टि हुई है।",
    invite: "सिर्फ़ इनविटेशन से: आपको इनविटेशन के लिए आवेदन करना होता है।",
    mba: "सिर्फ़ MBA और CA स्टूडेंट्स और प्रोफ़ेशनल्स के लिए।",
    working: "सिर्फ़ वर्किंग प्रोफ़ेशनल्स के लिए।",
    groups: (g: string) => `ग्रुप: ${g}।`,
  },
};

/** The follow-up about profile is asked only when it would change the result. */
export function needsProfile(a: Pick<Answers, "goal" | "mode">, list: Programme[]): boolean {
  const g = goalOf(a.goal).goal;
  return a.mode === "myself" && list.some((p) => p.onlyFor && p.goals.includes(g));
}

const RHYTHMS: Rhythm[] = ["weekly", "bi-weekly", "weekends", "any"];

/** Ask "how often" only if some answer to it would change which programmes come back. */
export function rhythmChangesResult(a: Pick<Answers, "goal" | "mode" | "profile">, list: Programme[]): boolean {
  const key = (rhythm: Rhythm, freeOnly: boolean) =>
    findCircle({ ...a, rhythm, freeOnly }, list).matches.map((m) => m.programme.id).join(",");
  return [true, false].some((free) => new Set(RHYTHMS.map((r) => key(r, free))).size > 1);
}

export function findCircle(a: Answers, list: Programme[]): FinderResult {
  const wanted = goalOf(a.goal);
  const mode: Mode = a.goal === "college" ? "college" : a.mode;
  const excluded: Excluded = { paid: 0, feeUnknown: 0, cohort: 0, profile: 0 };
  const scored: Match[] = [];

  for (const p of list) {
    const primary = p.goals[0] === wanted.goal;
    const partial = !primary && p.goals.includes(wanted.goal);
    if (!primary && !partial) continue;

    // 1. Eligibility for this visitor
    if (mode === "myself" && p.entry === "cohort") {
      excluded.cohort++;
      continue;
    }
    if (p.onlyFor && a.profile && p.onlyFor !== a.profile) {
      excluded.profile++;
      continue;
    }
    // 2. Hard limits
    if (a.freeOnly && p.fee.status !== "free") {
      if (p.fee.status === "paid") excluded.paid++;
      else excluded.feeUnknown++;
      continue;
    }

    // 3. Rank what remains
    let score = primary ? 3 : 1;
    const reasons: string[] = [];
    const W = WORDS[a.lang ?? "en"];
    const goalText = a.lang === "hi" ? (HI_GOAL[wanted.label.toLowerCase()] ?? wanted.label) : wanted.label.toLowerCase();
    if (mode === "college" && p.entry === "cohort") {
      score += 2;
      reasons.push(W.cohort(p.minCohort));
    } else {
      reasons.push(primary ? W.primary(goalText) : W.partial(goalText));
      if (mode === "college") reasons.push(W.campus);
    }
    if (a.rhythm !== "any") {
      if (p.cadence === a.rhythm) {
        score += 1;
        reasons.push(W.rhythm(a.rhythm, p.commitment ?? a.rhythm));
      } else reasons.push(W.schedule(p.commitment));
    }
    // The fee label already shows paid or not confirmed; for "free", say where that was confirmed.
    if (p.fee.status === "free") reasons.push(W.free);
    if (p.inviteOnly) reasons.push(W.invite);
    if (p.onlyFor && !a.profile) reasons.push(p.onlyFor === "mba-ca" ? W.mba : W.working);
    if (p.groupSize) reasons.push(W.groups(p.groupSize));

    scored.push({ programme: p, score, fit: primary ? "strong" : "partial", reasons });
  }

  scored.sort((x, y) => y.score - x.score || x.programme.title.localeCompare(y.programme.title));
  const top = scored[0];
  const matches = top ? scored.filter((m, i) => i === 0 || (i === 1 && m.score >= top.score - 1)) : [];
  const tie = matches.length === 2 && matches[0].score === matches[1].score;

  let message: string | undefined;
  if (matches.length === 0 && a.lang === "hi") {
    const parts: string[] = [];
    if (excluded.paid) parts.push(`${excluded.paid} पेड विकल्प`);
    if (excluded.feeUnknown) parts.push(`${excluded.feeUnknown} विकल्प जिनकी फ़ीस पक्की नहीं है`);
    if (excluded.cohort) parts.push(`${excluded.cohort} प्रोग्राम जिन्हें सिर्फ़ कॉलेज बुक कर सकते हैं`);
    if (excluded.profile) parts.push(`${excluded.profile} किसी दूसरी प्रोफ़ाइल के लिए`);
    message =
      a.freeOnly && (excluded.paid || excluded.feeUnknown)
        ? `कोई पक्का फ़्री विकल्प इस कॉम्बिनेशन से मेल नहीं खाता।${parts.length ? ` हमें ${parts.join(" और ")} मिले। हम इनमें से किसी को फ़्री नहीं कहेंगे।` : ""}`
        : `इस कॉम्बिनेशन से कुछ भी मेल नहीं खाता।${parts.length ? ` हमने ${parts.join(" और ")} छोड़ दिए।` : ""}`;
  } else if (matches.length === 0) {
    const parts: string[] = [];
    if (excluded.paid) parts.push(`${excluded.paid} paid option${excluded.paid > 1 ? "s" : ""}`);
    if (excluded.feeUnknown)
      parts.push(`${excluded.feeUnknown} option${excluded.feeUnknown > 1 ? "s" : ""} whose fee is not confirmed`);
    if (excluded.cohort) parts.push(`${excluded.cohort} programme${excluded.cohort > 1 ? "s" : ""} only colleges can book`);
    if (excluded.profile) parts.push(`${excluded.profile} for a different profile`);
    message =
      a.freeOnly && (excluded.paid || excluded.feeUnknown)
        ? `No confirmed free option matches this combination.${parts.length ? ` We found ${parts.join(" and ")}. We won't call ${excluded.paid + excluded.feeUnknown > 1 ? "any of them" : "it"} free.` : ""}`
        : `Nothing matches this combination.${parts.length ? ` We left out ${parts.join(" and ")}.` : ""}`;
  }
  return { matches, excluded, message, tie };
}
