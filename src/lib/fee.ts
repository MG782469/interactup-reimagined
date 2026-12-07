import type { Fee } from "@/content/schema";
import type { Lang } from "./i18n-words";

/** Fee wording, shared by the fee label (client) and the compare page (server). */
export function feeText(fee: Fee, lang: Lang = "en") {
  const hi = lang === "hi";
  if (fee.status === "free") return hi ? "फ़्री (पुष्टि हुई)" : "Free (confirmed)";
  if (fee.status === "paid") {
    if (fee.ratePerStudentDay) {
      const r = fee.ratePerStudentDay.toLocaleString("en-IN");
      return hi ? `पेड · ₹${r}/स्टूडेंट/दिन से` : `Paid · from ₹${r}/student/day`;
    }
    if (fee.price) return `${hi ? "पेड" : "Paid"} · ₹${fee.price.toLocaleString("en-IN")}`;
    return hi ? "पेड" : "Paid";
  }
  return hi ? "फ़ीस पक्की नहीं" : "Fee not confirmed";
}
