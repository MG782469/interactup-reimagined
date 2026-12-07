import { describe, expect, it } from "vitest";
import { CATALOGUE, staleRecords, validateCatalogue } from "@/content";
import { PROGRAMMES } from "@/content/programmes";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- tests deliberately break records
const clone = () => structuredClone(PROGRAMMES) as unknown as Record<string, any>[];

describe("content checks", () => {
  it("the shipped catalogue is valid", () => {
    expect(CATALOGUE.length).toBe(12);
  });

  it("every programme defines an action for all four doors, including both Club actions", () => {
    for (const p of CATALOGUE) {
      expect(p.actions.student).toBeDefined();
      expect(p.actions.college).toBeDefined();
      expect(p.actions.brand).toBeDefined();
      expect(p.actions.community.attend.href).toMatch(/^https:\/\//);
      expect(p.actions.community.propose.kind).toBe("draft");
    }
  });

  it("fails a record without a source", () => {
    const c = clone();
    delete c[0].sourceUrl;
    expect(() => validateCatalogue(c)).toThrow();
  });

  it("fails a record missing the Club propose action", () => {
    const c = clone();
    delete c[1].actions.community.propose;
    expect(() => validateCatalogue(c)).toThrow();
  });

  it("fails a free fee with no source", () => {
    const c = clone();
    c[2].fee = { status: "free" };
    expect(() => validateCatalogue(c)).toThrow(/source|Required/);
  });

  it("fails a cohort programme whose student action is Apply instead of Share with faculty", () => {
    const c = clone();
    c[0].actions.student = { kind: "link", label: "Apply", href: "https://example.org" };
    expect(() => validateCatalogue(c)).toThrow(/cohort/);
  });

  it("fails duplicate ids", () => {
    const c = clone();
    c[1].id = c[0].id;
    expect(() => validateCatalogue(c)).toThrow(/Duplicate/);
  });

  it("flags records older than 30 days", () => {
    expect(staleRecords(CATALOGUE, new Date("2026-12-07"))).toEqual([]);
    expect(staleRecords(CATALOGUE, new Date("2027-01-20")).length).toBe(12);
  });
});

describe("editable content files", () => {
  it("explains a broken record in words an editor can act on", () => {
    const bad = clone();
    delete bad[0].fee.source;
    bad[2].title = "";
    let message = "";
    try {
      validateCatalogue(bad);
    } catch (e) {
      message = (e as Error).message;
    }
    expect(message).toContain("content/programmes.json has 2 problem(s)");
    expect(message).toContain('item 1 ("immersion"), field "fee.source": missing (this field is required)');
    expect(message).toContain('item 3 ("weekend-showcases"), field "title"');
    expect(message).toContain("docs/EDITING.md");
  });
});
