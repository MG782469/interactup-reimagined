"use client";

import { useId, useRef } from "react";
import { DOORS, type Door } from "@/content/schema";
import { DOOR_META } from "@/lib/door";
import { useT } from "@/lib/i18n";

/**
 * Role selector: a labelled radio group. Tab reaches it once; arrow keys (and Home/End) move
 * between roles and choose as they go, as in a native radio group. The coloured thumb slides
 * to the chosen role; with reduced motion it jumps.
 */
export function DoorSwitch({ door, onChoose, label = "What brings you here?" }: { door: Door | null; onChoose: (d: Door) => void; label?: string }) {
  const id = useId();
  const t = useT();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const i = door ? DOORS.indexOf(door) : -1;
  // With nothing chosen yet, the first role takes the tab stop.
  const tabStop = i >= 0 ? i : 0;

  function onKeyDown(e: React.KeyboardEvent, at: number) {
    const last = DOORS.length - 1;
    const next =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (at === last ? 0 : at + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (at === 0 ? last : at - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    onChoose(DOORS[next]);
    refs.current[next]?.focus();
  }

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-semibold">{t(label)}</p>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className="relative mt-2 grid grid-cols-4 rounded-full border-2 border-ink bg-white p-1 shadow-hard-sm"
      >
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 rounded-full border-2 border-ink transition-[transform,background-color,opacity] duration-300 ease-out"
          style={{
            width: "calc((100% - 0.5rem) / 4)",
            transform: `translateX(${Math.max(i, 0) * 100}%)`,
            background: door ? DOOR_META[door].color : "transparent",
            opacity: door ? 1 : 0,
          }}
        />
        {DOORS.map((d, at) => {
          const active = d === door;
          return (
            <button
              key={d}
              ref={(el) => { refs.current[at] = el; }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={at === tabStop ? 0 : -1}
              onClick={() => onChoose(d)}
              onKeyDown={(e) => onKeyDown(e, at)}
              className="relative z-10 min-h-11 rounded-full px-1 text-sm font-semibold transition-colors duration-300"
              style={{ color: active ? DOOR_META[d].onColor : undefined }}
            >
              {t(DOOR_META[d].label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
