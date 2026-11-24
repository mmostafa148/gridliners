import { getLocale, getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";
import type { Criterion, ParentCategory } from "@/lib/api/types";
import { categoryArtwork } from "@/lib/website-v2-categories";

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
            <p className="v2-index-kicker">{t("sheetLabel")}</p>
            <h2 className="mt-3 max-w-[18ch] text-h1 uppercase">{t("frameworkTitle")}</h2>
          </div>
          <p className="max-w-[52ch] text-body-md text-navy-700">{t("frameworkBody")}</p>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {sheets.map(({ parent, criteria }, index) => (
            <li key={parent.id} className="bg-white p-5 xl:p-6">
              <h3 className="mb-5 text-h4 uppercase">
                <span className="mb-2 block text-xs font-bold text-navy-600">{String(index + 1).padStart(2, "0")}</span>
                {parent.name[locale]}
              </h3>
              <dl className="space-y-3">
                {criteria.map((criterion) => (
                  <div key={criterion.id}>
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <dt>{criterion.name[locale]}</dt>
                      <dd className="shrink-0 font-bold tabular-nums">{criterion.weight}%</dd>
                    </div>
                    <span aria-hidden className="v2-meter relative mt-1.5 block h-2.5 bg-navy-900">
                      <span className="absolute inset-y-0 start-0" style={{
                        width: `${criterion.weight}%`,
                        backgroundColor: categoryArtwork[parent.id]?.color ?? "var(--color-blue-700)",
                      }} />
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 text-xs font-bold uppercase">
                  <dt>{t("totalLabel")}</dt>
                  <dd>{criteria.reduce((total, row) => total + row.weight, 0)}%</dd>
                </div>
              </dl>
            </li>
          ))}
          <li className="relative isolate min-h-44 overflow-hidden bg-navy-900 p-5 text-white xl:p-6">
            <span aria-hidden className="v2-art-steps v2-steps-from-start absolute inset-y-0 start-0 -z-10 w-full
              [--category-tint:var(--color-blue-700)]" />
            <p className="max-w-[26ch] text-body-sm">{tFair("reasoning")}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
