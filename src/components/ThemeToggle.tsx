"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

import { THEME_KEY } from "@/lib/boot-scripts";

/** Daylight / Midnight switch. Follows the device setting until the visitor picks one. */
export function ThemeToggle() {
  const t = useT();
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  function flip() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={flip}
      aria-pressed={dark ?? false}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold"
      // Until the theme is known on the client, don't announce a state that may be wrong.
      suppressHydrationWarning
    >
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
      {t("Midnight")}
    </button>
  );
}

