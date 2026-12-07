"use client";

import { useId, useState } from "react";
import { teamWhatsApp } from "@/content/official";
import { composeDraft, draftIsComplete } from "@/lib/draft";

type Props = { purpose: "brand" | "club"; programme: string; ideas: string[] };

/** One draft component for both the Brand and the Club door. Nothing is sent from this site. */
export function DraftComposer({ purpose, programme, ideas }: Props) {
  const id = useId();
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<number | "own">(0);
  const [ownIdea, setOwnIdea] = useState("");
  const [edited, setEdited] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  const idea = choice === "own" ? ownIdea : ideas[choice];
  const generated = composeDraft({ purpose, programme, senderName: name, idea });
  const text = edited ?? generated;
  const complete = draftIsComplete(text, programme);
  const who = purpose === "brand" ? "Brand or company name" : "Club or community name";

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied. Paste it into WhatsApp or an email to InteractUp.");
    } catch {
      setStatus("Couldn't copy automatically. Select the text in the preview and copy it.");
    }
  }

  return (
    <section id="draft" aria-labelledby={`${id}-h`} className="card scroll-mt-4 bg-cream p-4">
      <h3 id={`${id}-h`} className="eyebrow">
        {purpose === "brand" ? "Draft an enquiry" : "Draft a proposal"}
      </h3>
      <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-sm">
        <li>Add your {purpose === "brand" ? "brand" : "club"} name and pick what you could contribute.</li>
        <li>Check the message below; you can edit it.</li>
        <li>Copy it or open it in WhatsApp, and send it yourself to InteractUp&apos;s team. Nothing is sent from this site.</li>
      </ol>
      <label htmlFor={`${id}-n`} className="mt-3 block text-sm font-semibold">
        {who}
      </label>
      <input id={`${id}-n`} className="field mt-1" value={name} onChange={(e) => { setName(e.target.value); setEdited(null); }} />

      <fieldset className="mt-3">
        <legend className="text-sm font-semibold">
          What you could contribute <span className="font-normal text-muted">(ideas only; InteractUp confirms what is possible)</span>
        </legend>
        {purpose === "club" && (
          <p className="mt-1 text-sm text-muted">Short on budget? Offer what your club already has: a venue, volunteers, or an audience of members.</p>
        )}
        <div className="mt-1 space-y-1">
          {ideas.map((t, i) => (
            <label key={t} className="flex min-h-11 items-center gap-2 text-sm">
              <input type="radio" name={`${id}-idea`} checked={choice === i} onChange={() => { setChoice(i); setEdited(null); }} className="size-4 accent-ink" />
              {t}
            </label>
          ))}
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="radio" name={`${id}-idea`} checked={choice === "own"} onChange={() => { setChoice("own"); setEdited(null); }} className="size-4 accent-ink" />
            My own idea
          </label>
          {choice === "own" && (
            <input aria-label="Your idea" className="field" value={ownIdea} onChange={(e) => { setOwnIdea(e.target.value); setEdited(null); }} />
          )}
        </div>
      </fieldset>

      <label htmlFor={`${id}-t`} className="mt-3 block text-sm font-semibold">
        Preview (you can edit it)
      </label>
      <textarea id={`${id}-t`} rows={8} className="field mt-1 text-sm" value={text} onChange={(e) => setEdited(e.target.value)} />
      {!complete && (
        <p className="mt-1 text-sm">
          {/\(add your (brand|club) name\)/.test(text) ? `Add your ${purpose === "brand" ? "brand" : "club"} name` : "Add what you could contribute"} so the team knows who is writing and can reply.
        </p>
      )}
      <p className="mt-2 text-sm text-muted">This goes to InteractUp&apos;s real team on WhatsApp. Send it only for a real enquiry.</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-dark" onClick={copy} disabled={!complete} aria-disabled={!complete}>
          Copy message
        </button>
        <a
          className={`btn ${complete ? "" : "pointer-events-none opacity-50"}`}
          aria-disabled={!complete}
          href={complete ? teamWhatsApp(text) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setStatus("WhatsApp opened in a new tab. Nothing is sent until you press send there.")}
        >
          Open in WhatsApp
        </a>
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">
        {status}
      </p>
    </section>
  );
}
