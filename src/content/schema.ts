import { z } from "zod";

export const DOORS = ["student", "college", "brand", "community"] as const;
export type Door = (typeof DOORS)[number];

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");
const url = z.string().url();

/** A fee is "unknown" until it has been checked against a source. */
export const FeeSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("unknown") }),
  z.object({
    status: z.literal("free"),
    source: z.string().min(10, "say where the free status was confirmed"),
  }),
  z.object({
    status: z.literal("paid"),
    source: z.string().min(10, "say where the price was found"),
    ratePerStudentDay: z.number().int().positive().optional(),
    price: z.number().int().positive().optional(),
    note: z.string().optional(),
  }),
]);
export type Fee = z.infer<typeof FeeSchema>;

const LinkAction = z.object({ kind: z.literal("link"), label: z.string().min(2), href: url });
const ShareAction = z.object({ kind: z.literal("share"), door: z.enum(DOORS) });
const DraftAction = z.object({ kind: z.literal("draft") });

export const ActionSchema = z.discriminatedUnion("kind", [LinkAction, ShareAction, DraftAction]);
export type Action = z.infer<typeof ActionSchema>;
export type LinkActionT = z.infer<typeof LinkAction>;

export const GOALS = [
  "speaking",
  "wellness",
  "skills",
  "startup",
  "networking",
  "career",
  "creative",
  "social-impact",
  "college-trip",
] as const;

export const CADENCES = ["weekly", "bi-weekly", "weekends", "monthly", "multi-day", "self-paced", "project-based", "not-stated"] as const;
export type Goal = (typeof GOALS)[number];

export const ProgrammeSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(3),
    tagline: z.string().min(10),
    /** individual: a student joins alone. cohort: a college books a group. */
    entry: z.enum(["individual", "cohort"]),
    cadence: z.enum(CADENCES),
    /** The commitment wording from the source, shown as is. */
    commitment: z.string().optional(),
    inviteOnly: z.boolean().optional(),
    /** Only open to this profile; the finder asks about it only when it matters. */
    onlyFor: z.enum(["mba-ca", "working"]).optional(),
    /** Shown on Home. */
    featured: z.boolean().optional(),
    city: z.string().optional(),
    groupSize: z.string().optional(),
    days: z.object({ min: z.number().int().positive(), max: z.number().int().positive() }).optional(),
    minCohort: z.number().int().positive().optional(),
    fee: FeeSchema,
    goals: z.array(z.enum(GOALS)).min(1),
    highlights: z.array(z.object({ name: z.string(), detail: z.string() })).min(1),
    included: z.array(z.string()).optional(),
    /** Who takes part, for brands and clubs. */
    audience: z.string().min(10),
    /** Ideas shown to brands and clubs. Always labelled as proposals. */
    partnerIdeas: z.array(z.string()).min(2),
    clubIdeas: z.array(z.string()).min(2),
    actions: z.object({
      student: ActionSchema,
      college: ActionSchema,
      brand: ActionSchema,
      community: z.object({ attend: LinkAction, propose: DraftAction }),
    }),
    sourceUrl: url,
    lastVerified: isoDate,
  })
  .superRefine((p, ctx) => {
    if (p.entry === "cohort") {
      if (!p.days || !p.minCohort)
        ctx.addIssue({ code: "custom", message: `${p.id}: cohort programmes need days and minCohort` });
      if (p.actions.student.kind !== "share" || p.actions.student.door !== "college")
        ctx.addIssue({
          code: "custom",
          message: `${p.id}: students cannot join a cohort programme alone, so their action must share the College view`,
        });
    }
    if (p.entry === "individual" && p.actions.student.kind !== "link")
      ctx.addIssue({ code: "custom", message: `${p.id}: individual programmes need an Apply link for students` });
    if (p.days && p.days.min > p.days.max)
      ctx.addIssue({ code: "custom", message: `${p.id}: days.min is greater than days.max` });
  });

export type Programme = z.infer<typeof ProgrammeSchema>;
