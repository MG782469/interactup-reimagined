import { DOORS, type Door } from "@/content/schema";

export const STORAGE_KEY = "iu-door";

export const isDoor = (v: unknown): v is Door => typeof v === "string" && (DOORS as readonly string[]).includes(v);

export type DoorResolution = { door: Door | null; source: "url" | "saved" | "none"; invalidUrlDoor: boolean };

/** A door in the link wins; then the saved choice; then a neutral view. */
export function resolveDoor(urlValue: string | null | undefined, saved: string | null | undefined): DoorResolution {
  const invalidUrlDoor = urlValue != null && urlValue !== "" && !isDoor(urlValue);
  if (isDoor(urlValue)) return { door: urlValue, source: "url", invalidUrlDoor: false };
  if (isDoor(saved)) return { door: saved, source: "saved", invalidUrlDoor };
  return { door: null, source: "none", invalidUrlDoor };
}

export const DOOR_META: Record<Door, { label: string; ask: string; color: string; onColor: string }> = {
  student: { label: "Student", ask: "Explore programmes for me or my college", color: "#6D4AFF", onColor: "#FFF8EE" },
  college: { label: "College", ask: "Explore programmes for my students", color: "#0F9D58", onColor: "#121212" },
  brand: { label: "Brand", ask: "Explore a partnership", color: "#E8930C", onColor: "#121212" },
  community: { label: "Club", ask: "Attend or co-host an event", color: "#EF4D5A", onColor: "#121212" },
};
