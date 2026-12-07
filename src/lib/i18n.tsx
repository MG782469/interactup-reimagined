"use client";

import { useSyncExternalStore } from "react";

import { LANG_KEY, translate, type Lang } from "./i18n-words";

export { translate, type Lang };
const EVENT = "iu-lang-change";

function read(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function setLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {}
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event(EVENT));
}

/** The visitor's language. The server and first paint use English; Hindi applies right after. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en");
}
export function useT() {
  const lang = useLang();
  return (en: string) => translate(lang, en);
}

/** For server components: <T>English text</T>. */
export function T({ children }: { children: string }) {
  return <>{useT()(children)}</>;
}


export function LanguageToggle() {
  const lang = useLang();
  const next: Lang = lang === "hi" ? "en" : "hi";
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      className="inline-flex min-h-11 items-center rounded-full px-2.5 text-sm font-semibold"
      aria-label={next === "hi" ? "हिंदी में देखें (View in Hindi)" : "View in English"}
    >
      <span lang={next}>{next === "hi" ? "हिंदी" : "English"}</span>
    </button>
  );
}
