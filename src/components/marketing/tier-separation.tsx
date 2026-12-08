import { getTranslations } from "next-intl/server";

import type { Cycle, Tier } from "@/lib/api/types";
import { TIERS } from "@/lib/api/types";

const colors: Record<Tier, string> = {
  students: "#2fd3c5",
  freelancers: "#950298",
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
            <p className="v2-index-kicker v2-section-kicker">{t("thresholdLabel")}</p>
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
              <div key={tier} className="v2-threshold-row">
                <dt className="font-display font-bold uppercase">{tTier(tier)}</dt>
                <dd className="v2-threshold-bar" aria-label={`${t("thresholdLabel")}: ${threshold}`} style={{ "--threshold": `${threshold}%`, "--threshold-tint": colors[tier] } as React.CSSProperties}>
                  <span aria-hidden className="v2-threshold-below" />
                  <span aria-hidden className="v2-threshold-above">
                    {threshold}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
        <div aria-hidden className="v2-threshold-axis"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
        <ul className="v2-threshold-legend"><li><i className="bg-[#f0f1f3]" />{t("belowThreshold")}</li><li><i className="bg-blue-700" />{t("meetsThreshold")}</li></ul>
      </div>
    </section>
  );
}
