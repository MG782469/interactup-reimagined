import type { z } from "zod";

/**
 * Parses an editable content file and, if anything is wrong, fails with a message an editor
 * can act on: which file, which item (by its id), which field, and what is wrong.
 */
export function parseContent<T extends z.ZodTypeAny>(schema: T, raw: unknown, file: string): z.infer<T> {
  const r = schema.safeParse(raw);
  if (r.success) return r.data;
  const lines = r.error.issues.slice(0, 10).map((i) => {
    const [index, ...field] = i.path;
    const item = Array.isArray(raw) && typeof index === "number" ? (raw[index] as { id?: string } | undefined) : undefined;
    const where = typeof index === "number" ? `item ${index + 1}${item?.id ? ` ("${item.id}")` : ""}` : "the file";
    const what = i.message === "Required" ? "missing (this field is required)" : i.message;
    return `  • ${where}${field.length ? `, field "${field.join(".")}"` : ""}: ${what}`;
  });
  throw new Error(`${file} has ${r.error.issues.length} problem(s):\n${lines.join("\n")}\nSee docs/EDITING.md for what each field needs.`);
}
