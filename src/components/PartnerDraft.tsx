"use client";

import { useId, useState } from "react";
import type { Programme } from "@/content/schema";
import { DraftComposer } from "./DraftComposer";

/** Pick a programme, then draft. Brand and Club use the same composer. */
export function PartnerDraft({ purpose, list }: { purpose: "brand" | "club"; list: Programme[] }) {
  const id = useId();
  const [pid, setPid] = useState(list[0].id);
  const p = list.find((x) => x.id === pid)!;
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor={id} className="text-sm font-semibold">Programme</label>
        <select id={id} className="field mt-1" value={pid} onChange={(e) => setPid(e.target.value)}>
          {list.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
        </select>
        <p className="mt-1 text-sm text-muted">Who takes part: {p.audience}</p>
      </div>
      <DraftComposer key={p.id} purpose={purpose} programme={p.title} ideas={purpose === "brand" ? p.partnerIdeas : p.clubIdeas} />
    </div>
  );
}
