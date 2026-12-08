import { getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";

/**
 * How the panel is run.
 *
 * The rules an entrant cannot see but is entitled to know: who is allowed to
 * score their entry, when a result is actually final, what the panel is bound
 * by, and the one circumstance in which their entry can move.
 *
 * All four are governance rather than presentation, and all four come from the
 * documents rather than from copywriting. Assignment at parent level with
 * sub-categories inherited, and the rule that a result stays pending until every
 * assigned juror has scored (with the awards team entering a missing score on a
 * juror's behalf), are consolidated-decisions §2. The NDA is the same section.
 * The re-categorization window is addendum §1.3: during Tier Verification only,
 * before jury scoring opens, with the participant notified, and nothing moving
 * afterwards.
 *
 * On navy, because this is a different kind of statement from the framework
 * above it: that section is what an entrant is measured by, this one is how the
 * measuring is governed.
 */
export async function SelectionProcess() {
  const t = await getTranslations("jury.process");

  const rules = ["assignment", "complete", "nda", "recat"] as const;

  return (
    <section data-v2-band="jury-process" className="relative overflow-hidden bg-navy-900 text-white">
      <div className="v2-shell section-y relative">
        <V2Kicker name="process" />
        <h2 className="text-h1 text-balance uppercase">{t("title")}</h2>

        <dl className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {rules.map((rule, index) => (
            <div key={rule} className="min-h-44 bg-[#162546] p-6 text-white">
              <span aria-hidden className="v2-rule-number mb-5 block text-white">{String(index + 1).padStart(2, "0")}</span>
              <dt className="text-h4 text-balance uppercase">
                {t(`${rule}Title`)}
              </dt>
              <dd className="mt-3 max-w-[38ch] text-body-sm text-white/75">
                {t(`${rule}Body`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
