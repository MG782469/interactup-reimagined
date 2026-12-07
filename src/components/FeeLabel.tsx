"use client";

import type { Fee } from "@/content/schema";
import { useLang } from "@/lib/i18n";
import { feeText } from "@/lib/fee";

export { feeText };

export function FeeLabel({ fee }: { fee: Fee }) {
  const lang = useLang();
  const style =
    fee.status === "free" ? "bg-college text-[#121212]" : fee.status === "paid" ? "bg-brand/20" : "bg-white border-dashed";
  return (
    <span
      className={`inline-flex items-center rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-semibold ${style}`}
      title={fee.status === "unknown" ? "We haven't found a source for this fee yet." : fee.source}
    >
      {feeText(fee, lang)}
    </span>
  );
}
