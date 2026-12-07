"use client";

import { useSyncExternalStore } from "react";

export const SHORTLIST_KEY = "iu-shortlist";
const EVENT = "iu-shortlist-change";
const EMPTY: string[] = [];

/** Ids from a shared link: "/shortlist?ids=a,b". Only ids that exist are kept. */
export function parseIds(raw: string | null | undefined, known: string[]): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  for (const id of raw.split(",")) if (known.includes(id.trim())) seen.add(id.trim());
  return [...seen];
}

let cache: { raw: string | null; ids: string[] } = { raw: null, ids: EMPTY };
function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SHORTLIST_KEY);
  } catch {
    /* storage blocked */
  }
  if (raw !== cache.raw) {
    let ids: string[] = EMPTY;
    try {
      const v = raw ? JSON.parse(raw) : [];
      ids = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : EMPTY;
    } catch {
      ids = EMPTY;
    }
    cache = { raw, ids };
  }
  return cache.ids;
}
function write(ids: string[]) {
  try {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked: the change lasts for this page only */
  }
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** The visitor's shortlist, kept on this device only. No account, nothing sent. */
export function useShortlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ids,
    has: (id: string) => ids.includes(id),
    // Read the stored list at click time, so quick clicks on two buttons both count.
    toggle: (id: string) => {
      const now = read();
      write(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
    },
    replace: (next: string[]) => write(next),
  };
}
