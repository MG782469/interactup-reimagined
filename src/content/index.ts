import { z } from "zod";
import { PROGRAMMES } from "./programmes";
import { ProgrammeSchema, type Programme } from "./schema";
import { parseContent } from "./check";

export function validateCatalogue(raw: unknown): Programme[] {
  const list = parseContent(z.array(ProgrammeSchema), raw, "content/programmes.json");
  const seen = new Set<string>();
  for (const p of list) {
    if (seen.has(p.id)) throw new Error(`Duplicate programme id: ${p.id}`);
    seen.add(p.id);
  }
  return list;
}

/** Records not re-checked for more than `maxDays`. The build prints these as warnings. */
export function staleRecords(list: Programme[], today: Date, maxDays = 30): string[] {
  return list
    .filter((p) => (today.getTime() - new Date(p.lastVerified).getTime()) / 86_400_000 > maxDays)
    .map((p) => p.id);
}

// Runs at import time, so `next build` fails on an invalid record.
export const CATALOGUE: Programme[] = validateCatalogue(PROGRAMMES);

export const getProgramme = (id: string) => CATALOGUE.find((p) => p.id === id);
