import type { Metadata } from "next";
import Link from "next/link";
import { CATALOGUE } from "@/content";
import { ProgrammeBrowser } from "@/components/ProgrammeBrowser";
import { DOOR_META, isDoor } from "@/lib/door";

export const metadata: Metadata = { title: "Programmes" };

type Props = { searchParams: Promise<{ door?: string }> };

export default async function ProgrammesPage({ searchParams }: Props) {
  const d = (await searchParams).door;
  const door = isDoor(d) ? d : null;
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <p className="eyebrow text-muted">{door ? `${DOOR_META[door].label} view` : "All programmes"}</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">Programmes</h1>
      <p className="mt-2 max-w-2xl">
        Every InteractUp programme in one place. Fees are only marked free or paid where InteractUp&apos;s own site says
        so; checked on 7 December 2026. Not sure where to start?{" "}
        <Link href="/circle" className="font-semibold underline">Find your circle</Link>, or{" "}
        <Link href="/compare" className="font-semibold underline">compare two side by side</Link>. Saved ones are in{" "}
        <Link href="/shortlist" className="font-semibold underline">your shortlist</Link>.
      </p>
      <ProgrammeBrowser list={CATALOGUE} door={door} />
    </div>
  );
}
