"use client";

import { useId, useState } from "react";
import { OFFICIAL } from "@/content/official";
import { estimateCost, inr, type EstimateLimits } from "@/lib/estimate";
import { useLang, useT } from "@/lib/i18n";

export function Estimator({ limits, briefHref }: { limits: EstimateLimits; briefHref?: string }) {
  const [students, setStudents] = useState(String(Math.max(30, limits.minCohort)));
  const [days, setDays] = useState(Math.min(3, limits.maxDays));
  const id = useId();
  const t = useT();
  const hi = useLang() === "hi";
  const result = estimateCost({ students: Number(students), days }, limits);
  const dayOptions = Array.from({ length: limits.maxDays - limits.minDays + 1 }, (_, i) => limits.minDays + i);

  return (
    <section id="estimate" aria-labelledby={`${id}-h`} className="card scroll-mt-4 bg-cream p-4">
      <h3 id={`${id}-h`} className="eyebrow">
        {t("Estimate cost")}
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${id}-s`} className="text-sm font-semibold">
            {t("Students")}
          </label>
          <input
            id={`${id}-s`}
            inputMode="numeric"
            className="field mt-1"
            value={students}
            onChange={(e) => setStudents(e.target.value.replace(/\D/g, ""))}
          />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className="text-sm font-semibold">
            {t("Days")}
          </label>
          <select id={`${id}-d`} className="field mt-1" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {dayOptions.map((d) => (
              <option key={d} value={d}>
                {d} {hi ? "दिन" : "days"}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div aria-live="polite" className="mt-3 rounded-xl border-2 border-dashed border-ink/40 bg-white p-3">
        {result.ok ? (
          <>
            <p className="font-semibold">
              {hi ? `${students} स्टूडेंट्स × ${days} दिन × ${inr(limits.rate)} = ${inr(result.total)}` : result.formula}
            </p>
            <p className="mt-1 text-sm text-muted">
              {hi
                ? `शुरुआती अनुमान, ${inr(limits.rate)} प्रति स्टूडेंट प्रति दिन के हिसाब से। अंतिम कोटेशन रहने की व्यवस्था और कस्टम वर्कशॉप पर निर्भर करता है।`
                : `Starting estimate at ${inr(limits.rate)} per student per day. Final quotes depend on accommodation and custom workshops.`}
            </p>
          </>
        ) : (
          <p className="font-semibold">
            {hi
              ? Number(students) < limits.minCohort || !Number.isInteger(Number(students))
                ? `ग्रुप कम से कम ${limits.minCohort} स्टूडेंट्स से शुरू होते हैं।`
                : `प्रोग्राम ${limits.minDays}–${limits.maxDays} दिन के होते हैं।`
              : result.reason}
          </p>
        )}
      </div>
      {briefHref && result.ok && (
        <a className="btn mt-3" href={`${briefHref}?students=${students}&days=${days}`}>
          {t("Proposal brief for your HOD (PDF) →")}
        </a>
      )}
      <p className="mt-3 text-sm">
        {hi ? (
          <>
            यह वही रेट है जो{" "}
            <a className="underline" href={OFFICIAL.immersionEstimator}>आधिकारिक एस्टिमेटर</a> में है।
          </>
        ) : (
          <>
            Same rate as the{" "}
            <a className="underline" href={OFFICIAL.immersionEstimator}>official estimator</a>.
          </>
        )}
      </p>
    </section>
  );
}
