import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getProgramme } from "@/content";
import { DOOR_META, isDoor } from "@/lib/door";

/** The ₹ sign is only in the latin-ext font file, so it gets its own span. */
function withRupee(text: string) {
  return text.split(/(₹)/).map((part, i) =>
    part === "₹" ? (
      <span key={i} style={{ fontFamily: "InterExt", marginLeft: i > 0 ? 8 : 0 }}>
        ₹
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/** Link-preview image. The faculty link (?door=college) shows the facts a professor needs. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = getProgramme((await params).id);
  if (!p) return new Response("Not found", { status: 404 });
  const d = new URL(req.url).searchParams.get("door");
  const door = isDoor(d) ? d : null;
  const meta = door ? DOOR_META[door] : null;
  // Latin-ext files carry the ₹ sign; satori falls back across fonts with the same name.
  const font = (f: string) => readFile(join(process.cwd(), "assets/fonts", f));
  const [g1, g2, i1, i2] = await Promise.all([
    font("space-grotesk-latin-700-normal.woff"),
    font("space-grotesk-latin-ext-700-normal.woff"),
    font("inter-latin-400-normal.woff"),
    font("inter-latin-ext-400-normal.woff"),
  ]);

  const facts: string[] = [];
  if (door === "college" && p.days && p.minCohort) {
    facts.push(`${p.days.min}–${p.days.max} days`, `${p.minCohort}+ students`);
    if (p.fee.status === "paid" && p.fee.ratePerStudentDay)
      facts.push(`from ₹${p.fee.ratePerStudentDay.toLocaleString("en-IN")} / student / day`);
  } else {
    if (p.commitment) facts.push(p.commitment);
    facts.push(p.fee.status === "free" ? "Free" : p.fee.status === "paid" ? "Paid" : "Fee not confirmed");
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FFF8EE", border: "16px solid #121212", padding: "56px 64px", color: "#121212", fontFamily: "Inter" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 30, fontFamily: "Grotesk" }}>InteractUp, reimagined</div>
          {meta && (
            <div style={{ display: "flex", fontSize: 28, fontFamily: "Grotesk", padding: "8px 22px", borderRadius: 999, border: "4px solid #121212", background: meta.color, color: meta.onColor }}>
              {door === "college" ? "Faculty view" : `${meta.label} view`}
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, fontFamily: "Grotesk", lineHeight: 1.05 }}>{p.title}</div>
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 28 }}>
            {facts.map((f) => (
              <div key={f} style={{ display: "flex", fontSize: 30, padding: "10px 22px", marginRight: 14, marginBottom: 12, borderRadius: 16, border: "4px solid #121212", background: "#FFFFFF", boxShadow: "6px 6px 0 #121212" }}>
                {withRupee(f)}
              </div>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#5b544b" }}>Concept redesign for the InteractUp Nexus Hackathon · not the official site</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Grotesk", data: g1, weight: 700 },
        { name: "GroteskExt", data: g2, weight: 700 },
        { name: "Inter", data: i1, weight: 400 },
        { name: "InterExt", data: i2, weight: 400 },
      ],
    },
  );
}
