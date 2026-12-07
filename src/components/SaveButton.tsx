"use client";

import { useShortlist } from "@/lib/shortlist";
import { useT } from "@/lib/i18n";

/** Adds a programme to the on-device shortlist. */
export function SaveButton({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  const { has, toggle } = useShortlist();
  const saved = has(id);
  const t = useT();
  return (
    <button type="button" aria-pressed={saved} onClick={() => toggle(id)} className={`btn ${saved ? "bg-brand/25" : ""} ${className}`}>
      <span aria-hidden="true">{saved ? "★" : "☆"}</span>
      {t(saved ? "Saved" : "Save")}
      <span className="sr-only"> {title} to your shortlist</span>
    </button>
  );
}
