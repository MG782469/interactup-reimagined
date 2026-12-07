import { describe, expect, it } from "vitest";
import { CATALOGUE } from "@/content";
import type { Programme } from "@/content/schema";
import { GOAL_OPTIONS, findCircle, needsProfile, rhythmChangesResult, type Answers, type Mode, type Rhythm } from "@/lib/finder";

const ids = (a: Answers, list: Programme[] = CATALOGUE) => findCircle(a, list).matches.map((m) => m.programme.id);

describe("finder on the real catalogue", () => {
  it("happy path from the concept: speak · myself · weekly · free only → Fluency Coaching first", () => {
    const r = findCircle({ goal: "speak", mode: "myself", rhythm: "weekly", freeOnly: true }, CATALOGUE);
    expect(r.matches[0].programme.id).toBe("fluency-coaching");
    expect(r.matches[0].reasons.join(" ")).toMatch(/can meet weekly/);
    expect(r.matches[0].fit).toBe("strong");
  });

  it("honest zero: career · free only finds no confirmed free option and says why", () => {
    const r = findCircle({ goal: "career", mode: "myself", rhythm: "any", freeOnly: true }, CATALOGUE);
    expect(r.matches).toEqual([]);
    expect(r.message).toMatch(/^No confirmed free option matches/);
    expect(r.message).toMatch(/1 paid option/);
    expect(r.message).toMatch(/not confirmed/);
  });

  it("'apply myself' never returns a programme only colleges can book", () => {
    expect(ids({ goal: "skills", mode: "myself", rhythm: "any", freeOnly: false })).not.toContain("immersion");
  });

  it("'bring a programme to my college' puts Immersion first and explains cohort size", () => {
    const r = findCircle({ goal: "college", mode: "myself", rhythm: "any", freeOnly: false }, CATALOGUE);
    expect(r.matches[0].programme.id).toBe("immersion");
    expect(r.matches[0].reasons.join(" ")).toContain("Your college can book this programme for a group of 20 or more students.");
  });

  it("asks about profile only when it changes the result", () => {
    expect(needsProfile({ goal: "network", mode: "myself" }, CATALOGUE)).toBe(true);
    expect(needsProfile({ goal: "speak", mode: "myself" }, CATALOGUE)).toBe(false);
  });

  it("an MBA/CA visitor is not shown the non-MBA group", () => {
    expect(ids({ goal: "network", mode: "myself", rhythm: "any", freeOnly: false, profile: "mba-ca" })).not.toContain(
      "professionals-non-mba",
    );
  });
});

describe("finder invariants over every combination", () => {
  const modes: Mode[] = ["myself", "college"];
  const rhythms: Rhythm[] = ["weekly", "bi-weekly", "weekends", "any"];
  const all: Answers[] = GOAL_OPTIONS.flatMap((g) =>
    modes.flatMap((mode) => rhythms.flatMap((rhythm) => [true, false].map((freeOnly) => ({ goal: g.id, mode, rhythm, freeOnly })))),
  );

  it("every path ends in 0, 1 or 2 results, each with at least one reason", () => {
    for (const a of all) {
      const r = findCircle(a, CATALOGUE);
      expect(r.matches.length).toBeLessThanOrEqual(2);
      for (const m of r.matches) expect(m.reasons.length).toBeGreaterThan(0);
      if (r.matches.length === 0) expect(r.message).toBeTruthy();
    }
  });

  it("'free only' never returns a paid or not-confirmed programme", () => {
    for (const a of all.filter((x) => x.freeOnly))
      for (const m of findCircle(a, CATALOGUE).matches) expect(m.programme.fee.status).toBe("free");
  });
});

describe("prepared test catalogue (not InteractUp's)", () => {
  const base = CATALOGUE.find((p) => p.id === "fluency-coaching")!;
  const paid: Programme = { ...base, id: "t-paid", title: "Test paid", fee: { status: "paid", price: 100, source: "test fixture only" } };
  const unknown: Programme = { ...base, id: "t-unknown", title: "Test unknown", fee: { status: "unknown" } };

  it("10-second honesty test: free only → zero, naming 1 paid and 1 not-confirmed", () => {
    const r = findCircle({ goal: "speak", mode: "myself", rhythm: "any", freeOnly: true }, [paid, unknown]);
    expect(r.matches).toEqual([]);
    expect(r.message).toBe(
      "No confirmed free option matches this combination. We found 1 paid option and 1 option whose fee is not confirmed. We won't call any of them free.",
    );
  });

  it("equally good options are shown side by side as a tie", () => {
    const a = { ...base, id: "t-a", title: "A" };
    const b = { ...base, id: "t-b", title: "B" };
    const r = findCircle({ goal: "speak", mode: "myself", rhythm: "weekly", freeOnly: false }, [a, b]);
    expect(r.matches.map((m) => m.programme.id)).toEqual(["t-a", "t-b"]);
    expect(r.tie).toBe(true);
  });
});

describe("questions that don't change the result are skipped", () => {
  it("does not ask how often for the college branch", () => {
    expect(rhythmChangesResult({ goal: "college", mode: "college" }, CATALOGUE)).toBe(false);
  });
  it("asks how often when it changes the result", () => {
    expect(rhythmChangesResult({ goal: "speak", mode: "myself" }, CATALOGUE)).toBe(true);
  });
  it("does not repeat a paid or unconfirmed fee in the reasons (the fee label shows it)", () => {
    const r = findCircle({ goal: "career", mode: "myself", rhythm: "any", freeOnly: false, profile: "student" }, CATALOGUE);
    expect(r.matches.flatMap((m) => m.reasons).join(" ")).not.toMatch(/^Paid|Fee not confirmed/m);
  });
});

describe("Hindi", () => {
  it("gives the same results with reasons in Hindi", () => {
    const a = { goal: "college", mode: "college", rhythm: "any", freeOnly: false } as const;
    const en = findCircle(a, CATALOGUE);
    const hi = findCircle({ ...a, lang: "hi" }, CATALOGUE);
    expect(hi.matches.map((m) => m.programme.id)).toEqual(en.matches.map((m) => m.programme.id));
    expect(hi.matches[0].reasons[0]).toBe("आपका कॉलेज 20 या उससे ज़्यादा स्टूडेंट्स के ग्रुप के लिए यह प्रोग्राम बुक कर सकता है।");
  });
  it("keeps the honest zero honest in Hindi", () => {
    const r = findCircle({ goal: "career", mode: "myself", rhythm: "any", freeOnly: true, profile: "student", lang: "hi" }, CATALOGUE);
    expect(r.matches).toHaveLength(0);
    expect(r.message).toMatch(/^कोई पक्का फ़्री विकल्प इस कॉम्बिनेशन से मेल नहीं खाता।/);
    expect(r.message).toContain("हम इनमें से किसी को फ़्री नहीं कहेंगे।");
  });
});
