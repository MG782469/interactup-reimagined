"use client";

import { OFFICIAL } from "@/content/official";
import { useLang } from "@/lib/i18n";

/** The concept disclaimer, in the visitor's language. */
export function FooterNote() {
  const link = <a className="underline" href={OFFICIAL.home}>interactup.in</a>;
  return useLang() === "hi" ? (
    <p>
      <b className="text-ink">कॉन्सेप्ट रीडिज़ाइन</b>, InteractUp Nexus Hackathon 2026 के लिए बनाया गया। यह InteractUp की
      आधिकारिक वेबसाइट नहीं है। हर साइन-अप और प्रस्ताव InteractUp के अपने फ़ॉर्म पर जाता है; आधिकारिक साइट है {link}।
    </p>
  ) : (
    <p>
      <b className="text-ink">Concept redesign</b> built for the InteractUp Nexus Hackathon 2026. This is not the official
      InteractUp website. Every sign-up and proposal goes to InteractUp&apos;s own forms; the official site is {link}.
    </p>
  );
}
