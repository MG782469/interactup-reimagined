"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Programme } from "@/content/schema";
import { parseIds, useShortlist } from "@/lib/shortlist";
import { CADENCE } from "./ProgrammeView";
import { FeeLabel } from "./FeeLabel";
import { SaveButton } from "./SaveButton";

export function ShortlistView({ catalogue }: { catalogue: Programme[] }) {
  const params = useSearchParams();
  const known = catalogue.map((p) => p.id);
  const shared = parseIds(params.get("ids"), known);
  const mine = useShortlist();
  const isShared = params.has("ids");
  const ids = isShared ? shared : mine.ids.filter((id) => known.includes(id));
  const list = ids.map((id) => catalogue.find((p) => p.id === id)!);
  const [pick, setPick] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const link = `${origin}/shortlist?ids=${ids.join(",")}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Shortlist link copied. Anyone with it sees these programmes; nothing else is shared.");
    } catch {
      setStatus("Couldn't copy automatically. Copy the link from the box.");
    }
  }
  const togglePick = (id: string) => setPick((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x.slice(-1), id]));

  if (list.length === 0)
    return (
      <div className="card mt-6 p-5">
        <p className="text-lg font-semibold">{isShared ? "This shortlist link has no programmes we recognise." : "Your shortlist is empty."}</p>
        <p className="mt-1 text-sm">Press ☆ Save on any programme to keep it here. It stays on this device; there is no account.</p>
        <Link href="/programmes" className="btn btn-dark mt-4">Browse programmes →</Link>
      </div>
    );

  return (
    <div className="mt-6">
      {isShared && (
        <div className="card mb-5 bg-cream p-4">
          <p className="font-semibold">Someone shared this shortlist with you.</p>
          <button type="button" className="btn mt-2" onClick={() => { mine.replace([...new Set([...mine.ids, ...shared])]); setStatus("Added to your own shortlist on this device."); }}>
            Add these to my shortlist
          </button>
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((p) => (
          <li key={p.id} className="card flex flex-col p-4">
            <p className="text-xs font-bold tracking-widest uppercase text-muted">{p.commitment ?? CADENCE[p.cadence]}</p>
            <h2 className="mt-1 font-display text-xl font-bold">{p.title}</h2>
            <p className="mt-1 text-sm">{p.tagline}</p>
            <div className="mt-3"><FeeLabel fee={p.fee} /></div>
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
              <Link href={`/programmes/${p.id}`} className="btn btn-dark">Open <span className="sr-only">{p.title}</span> →</Link>
              {!isShared && <SaveButton id={p.id} title={p.title} />}
              {list.length > 1 && (
                <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" className="size-4 accent-ink" checked={pick.includes(p.id)} onChange={() => togglePick(p.id)} />
                  Compare
                </label>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {list.length > 1 && (
          pick.length === 2 ? (
            <Link href={`/compare?a=${pick[0]}&b=${pick[1]}`} className="btn btn-dark">Compare the two →</Link>
          ) : (
            <p className="text-sm text-muted">Tick two programmes to compare them side by side.</p>
          )
        )}
      </div>
      {!isShared && (
        <section aria-labelledby="send-h" className="card mt-6 p-4">
          <h2 id="send-h" className="eyebrow">Send this shortlist</h2>
          <p className="mt-1 text-sm">To a friend or your professor. The link holds only the programme names; no login.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-dark" onClick={copy}>Copy shortlist link</button>
            <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`My InteractUp shortlist: ${link}`)}`}>WhatsApp</a>
          </div>
          <label htmlFor="shortlist-link" className="mt-3 block text-sm font-semibold">Shortlist link</label>
          <input id="shortlist-link" readOnly value={link} className="field mt-1 font-mono text-sm" onFocus={(e) => e.currentTarget.select()} />
        </section>
      )}
      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">{status}</p>
    </div>
  );
}
