export type EstimateInput = { students: number; days: number };
export type EstimateLimits = { minCohort: number; minDays: number; maxDays: number; rate: number };

export type Estimate =
  | { ok: true; total: number; perStudent: number; formula: string }
  | { ok: false; reason: string };

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Starting estimate only, computed from the stored rate. Final quotes come from InteractUp. */
export function estimateCost({ students, days }: EstimateInput, l: EstimateLimits): Estimate {
  if (!Number.isInteger(students) || students < l.minCohort)
    return { ok: false, reason: `Cohorts start at ${l.minCohort} students.` };
  if (!Number.isInteger(days) || days < l.minDays || days > l.maxDays)
    return { ok: false, reason: `Programmes run ${l.minDays}–${l.maxDays} days.` };
  const perStudent = l.rate * days;
  const total = perStudent * students;
  return {
    ok: true,
    total,
    perStudent,
    formula: `${students} students × ${days} days × ${inr(l.rate)} = ${inr(total)}`,
  };
}
