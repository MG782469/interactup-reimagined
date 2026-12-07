import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CATALOGUE, getProgramme } from "@/content";
import { ProgrammeView } from "@/components/ProgrammeView";
import { DOOR_META, isDoor } from "@/lib/door";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ door?: string }> };

export function generateStaticParams() {
  return CATALOGUE.map((p) => ({ id: p.id }));
}

/** The door in the URL shapes the link preview, so a shared faculty link previews as the College view. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const p = getProgramme((await params).id);
  if (!p) return {};
  const door = (await searchParams).door;
  const isCollege = door === "college";
  const title = isDoor(door) ? `${p.title} · ${isCollege ? "Faculty" : DOOR_META[door].label} view` : p.title;
  const description =
    isCollege && p.days && p.minCohort && p.fee.status === "paid" && p.fee.ratePerStudentDay
      ? `${p.days.min}–${p.days.max} days, ${p.minCohort}+ students, from ₹${p.fee.ratePerStudentDay.toLocaleString("en-IN")} per student per day. Official proposal page included.`
      : p.tagline;
  const image = `/og/${p.id}${isDoor(door) ? `?door=${door}` : ""}`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ProgrammePage({ params }: Props) {
  const p = getProgramme((await params).id);
  if (!p) notFound();
  return (
    <Suspense>
      <ProgrammeView programme={p} />
    </Suspense>
  );
}
