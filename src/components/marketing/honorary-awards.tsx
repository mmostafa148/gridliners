import { getLocale, getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";
import type { HonoraryDesignationOption } from "@/lib/api/types";

/**
 * One mark per designation, keyed by `HonoraryType`.
 *
 * The marks name the subject each award is attached to rather than dressing it:
 * a graduate, a person who draws, an organisation, a piece of work, a school, an
 * audience, a leaf. Addendum §1.4 is explicit that a designation belongs to a
 * person or an entity and not to an entry, and that is the one thing these can
 * usefully say.
 *
 * Nothing here may look like a medal. Rank is what the categories above compete
 * for and what these sit outside of, so no cups, no laurels, no stars — and no
 * gold, which on this site means current-or-awarded and is not free for
 * decoration.
 */

/**
 * The seven awards nobody enters.
 *
 * Addendum §1.4: honorary designations are jury and Admin designated, never
 * paid, attached to a person or an organisation rather than to an entry, and
 * they sit outside the vote-ranking model entirely. So the one thing this block
 * must not do is read as an eighth category.
 *
 * It is built to be a different system rather than a different colour of the
 * same one:
 *
 *  - **No coordinate.** Every enterable sub-category above carries one, because
 *    a coordinate is what you hold a position in. There is no group to be
 *    ranked inside here, so there is no code, and its absence is the clearest
 *    statement on the page that this is not part of that matrix.
 *  - **No fee, anywhere.** The bands above put a number on every row. This
 *    block has no money column at all, which says "never paid" more plainly
 *    than a row of struck-through zeroes could.
 *  - **Not seven cards.** The seven run across in one ruled row, taken in at
 *    once, where the categories above are seven full-width photographic
 *    sections you scroll through and choose between. Boxes here would face those
 *    sections one for one and invite exactly the parallel reading this has to
 *    avoid, so nothing is drawn around them at all: the marks and one shared
 *    baseline do the grouping.
 *  - **Inverted ground**, so the change of system registers before a word is
 *    read.
 *
 * The names come from `api.taxonomy.honoraryOptions()`, not from the
 * `honoraryType` message namespace. Both exist and both are bilingual; the
 * fixtures are the record the Admin menu is built from, and build-state's split
 * rule puts changeable records behind the API and leaves the message files to
 * editorial prose.
 */
export async function HonoraryAwards({
  options,
}: {
  options: HonoraryDesignationOption[];
}) {
  const [locale, t] = await Promise.all([
    getLocale() as Promise<Locale>,
    getTranslations("categories.honorary"),
  ]);

  if (options.length === 0) return null;

  const ordered = [...options].sort((a, b) => a.order - b.order);

  return (
    <section data-v2-band="category-honorary" id="honorary" className="relative scroll-mt-28 overflow-hidden bg-navy-900 text-cream-100">
      <div className="v2-shell section-y relative">
        <div className="v2-honorary-heading grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="v2-index-kicker v2-section-kicker">{t("outsideLabel")}</p>
            <h2 className="text-h1 text-balance uppercase text-white">
              {t("title")}
            </h2>
          </div>
            <ul className="flex flex-wrap gap-2 lg:col-span-6 lg:justify-end">
              {(["notEnterable", "notPaid", "chosen"] as const).map((key) => (
                <li
                  key={key}
                  className="bg-v2-cream px-4 py-3 font-sans text-[11px] font-bold uppercase text-navy-900"
                >
                  {t(key)}
                </li>
              ))}
            </ul>
        </div>

        {/* The seven across, not down.

            Nothing is drawn around them: no tile, no rule, no plate. Seven
            boxes facing the seven photographic category sections above would
            invite exactly the parallel reading this block has to avoid, and
            these are a set to be taken in at once rather than seven things to
            choose between. The mark, one shared baseline and the grid are
            enough to group them.

            Seven across only at `xl`, where each item still has room for a name
            like Sustainability & Innovation; four, three and two below that. */}
        <ul className="v2-honorary-grid mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ordered.map((option, index) => (
              <li key={option.id} className="v2-honorary-tile">
                <span aria-hidden>{String(index+1).padStart(2,"0")}</span>
                <p>{option.name[locale]}</p>
              </li>
          ))}
          <li className="v2-honorary-explanation text-body-sm text-white/85">
            <p>{t("body")}</p><p className="mt-3">{t("scope")}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
