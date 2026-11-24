import { getTranslations } from "next-intl/server";

import type { Cycle, Tier } from "@/lib/api/types";
import { TIERS } from "@/lib/api/types";

const colors: Record<Tier, string> = {
  students: "#2fd3c5",
  freelancers: "#950099",
  corporate: "#2123bc",
};

export async function TierSeparation({ cycle }: { cycle: Cycle }) {
  const [t, tTier] = await Promise.all([
    getTranslations("jury.fairness"),
    getTranslations("tier"),
  ]);

  return (
    <section data-v2-band="jury-tiers" className="bg-white text-navy-900">
      <div className="v2-shell section-y">
        <div className="grid gap-5 lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-20">
          <div>
            <p className="v2-index-kicker">{t("thresholdLabel")}</p>
            <h2 className="mt-3 max-w-[21ch] text-h1 uppercase">{t("title")}</h2>
          </div>
          <div className="max-w-[54ch] text-body-md text-navy-700">
            <p>{t("body")}</p>
            <p className="mt-3">{t("note")}</p>
          </div>
        </div>
        <dl className="mt-10 grid gap-5 lg:mt-14">
          {TIERS.map((tier) => {
            const threshold = cycle.shortlistThresholds[tier];
            return (
              <div key={tier} className="grid gap-2 sm:grid-cols-[minmax(10rem,1fr)_4fr] sm:items-center">
                <dt className="text-xs font-bold uppercase tracking-wide">{tTier(tier)}</dt>
                <dd className="relative flex h-9 items-center" aria-label={`${t("thresholdLabel")}: ${threshold}`}>
                  <span aria-hidden className="v2-meter absolute inset-0" style={{ backgroundColor: colors[tier] }}>
                    <span className="absolute inset-y-0 start-0 bg-navy-900" style={{ width: `${threshold}%` }} />
                  </span>
                  <span aria-hidden className="absolute bg-white px-1.5 py-0.5 text-xs font-bold tabular-nums text-navy-900"
                    style={{ insetInlineStart: `min(calc(${threshold}% + 0.25rem), calc(100% - 2.25rem))` }}>
                    {threshold}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-6 text-body-sm text-navy-700">{t("reasoning")}</p>
      </div>
    </section>
  );
}
