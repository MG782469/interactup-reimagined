// Tiny scripts that run before first paint. Plain strings in a plain module, so the
// server layout can inline them (exports of "use client" files can't be read on the server).
import { LANG_KEY } from "./i18n-words";

export const THEME_KEY = "iu-theme";

/** Runs before the page paints, so a dark-mode visitor never sees a flash of the light theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

/** Sets <html lang> before paint, so screen readers pick the right voice. */
export const LANG_SCRIPT = `try{if(localStorage.getItem("${LANG_KEY}")==="hi")document.documentElement.lang="hi"}catch(e){}`;
