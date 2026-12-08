import { getLocale, getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";
import type { Criterion, ParentCategory } from "@/lib/api/types";
import { categoryArtwork } from "@/lib/website-v2-categories";
import { CompositionPixels } from "@/components/brand/composition-pixels";

export async function ScoreSheets({ parents, criteria }: {
  parents: ParentCategory[];
  criteria: Criterion[];
}) {
  const locale = (await getLocale()) as Locale;
  const [t, tFair] = await Promise.all([
    getTranslations("jury.judging"),
    getTranslations("jury.fairness"),
  ]);
  const sheets = parents.map((parent) => ({
    parent,
    criteria: criteria.filter((c) => c.parentCategoryId === parent.id).sort((a, b) => b.weight - a.weight),
  })).filter((sheet) => sheet.criteria.length);

  return (
    <section data-v2-band="jury-sheets" className="bg-mist text-navy-900">
      <div className="v2-shell section-y">
        <div className="grid gap-5 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-20">
          <div>
            <p className="v2-index-kicker v2-section-kicker">{t("sheetLabel")}</p>
            <h2 className="mt-3 max-w-[18ch] text-h1 uppercase">{t("frameworkTitle")}</h2>
          </div>
          <p className="max-w-[52ch] text-body-md text-navy-700">{t("frameworkBody")}</p>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {sheets.map(({ parent, criteria }, index) => (
            <li key={parent.id} className="v2-scorecard bg-white">
              <h3 className="mb-5 text-h4 uppercase">
                <span className="mb-4 block font-sans text-xs font-semibold tracking-wide text-navy-600">{String(index + 1).padStart(2, "0")} / {String(sheets.length).padStart(2,"0")}</span>
                {parent.name[locale]}
              </h3>
              <dl className="space-y-3">
                {criteria.map((criterion) => (
                  <div key={criterion.id}>
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <dt>{criterion.name[locale]}</dt>
                      <dd className="shrink-0 font-display font-bold tabular-nums">{criterion.weight}%</dd>
                    </div>
                    <span aria-hidden className="v2-score-meter relative mt-1.5 block" style={{ "--score-tint": categoryArtwork[parent.id]?.color ?? "var(--color-blue-700)" } as React.CSSProperties}>
                      <span className="absolute inset-y-0 start-0" style={{
                        // Each of the ten cells represents five percentage points,
                        // as in the scorecard's original V2 scale.
                        width: `${Math.min(100, criterion.weight * 2)}%`,
                        backgroundColor: categoryArtwork[parent.id]?.color ?? "var(--color-blue-700)",
                      }} />
                    </span>
                  </div>
                ))}
                <div className="flex gap-2 pt-2 font-sans text-xs font-semibold uppercase text-navy-600">
                  <dt>{t("totalLabel")}</dt>
                  <dd>{criteria.reduce((total, row) => total + row.weight, 0)}%</dd>
                </div>
              </dl>
            </li>
          ))}
          <li className="v2-scorecard v2-score-publish relative isolate overflow-hidden bg-navy-900 text-white">
            <CompositionPixels layers={[[0,448,192,64,"#2123bc"],[0,384,64,64,"#2123bc"],[64,384,64,64,"#2123bc",.5],[192,448,64,64,"#2123bc",.35],[192,320,64,64,"#2123bc",.35],[128,384,64,64,"#2123bc",.15],[256,448,64,64,"#2123bc",.12]]} referenceWidth={392} referenceHeight={512} className="pointer-events-none absolute inset-0 -z-10"/>
            <h3 className="mb-5 text-h3 uppercase">{tFair("publishedTitle")}</h3>
            <p className="max-w-[26ch] text-body-sm">{tFair("reasoning")}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
