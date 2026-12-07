import type { Metadata } from "next";
import { Suspense } from "react";
import { CATALOGUE } from "@/content";
import { ShortlistView } from "@/components/ShortlistView";

export const metadata: Metadata = { title: "Your shortlist" };

export default function ShortlistPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">Saved on this device</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">Your shortlist</h1>
      <Suspense>
        <ShortlistView catalogue={CATALOGUE} />
      </Suspense>
    </div>
  );
}
