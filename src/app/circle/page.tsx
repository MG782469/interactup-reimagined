import type { Metadata } from "next";
import { CATALOGUE } from "@/content";
import { CircleFinder } from "@/components/CircleFinder";

export const metadata: Metadata = {
  title: "Find your circle",
  description: "A few questions, and the one or two InteractUp programmes that fit you, with the reason why.",
};

export default function CirclePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8">
      <p className="eyebrow text-student">Find your circle</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">A finder that explains itself</h1>
      <p className="mt-2 max-w-2xl text-lg">
        Answer a few questions. You get one or two programmes, why each fits, and whether its fee is confirmed. If
        nothing fits, we say so.
      </p>
      <div className="mt-8">
        <CircleFinder catalogue={CATALOGUE} />
      </div>
    </div>
  );
}
