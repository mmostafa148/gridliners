import { getLocale, getTranslations } from "next-intl/server";

import { CeremonyStage, EditionArchive } from "@/components/marketing/ceremony-design";
import type { Locale } from "@/i18n/routing";
import type { CeremonyEdition } from "@/lib/api/types";

export async function CeremonyGallery({ editions, activeYear, held }: {
  editions: CeremonyEdition[];
  activeYear: number;
  held: boolean;
}) {
  if (!editions.length) return null;
  const [t, tV2, event, locale] = await Promise.all([
    getTranslations("about.ceremony"),
    getTranslations("v2"),
    getTranslations("finalists.event"),
    getLocale() as Promise<Locale>,
  ]);

  const current = editions.find(({ year }) => year === activeYear) ?? editions[0];
  const other = editions.filter(({ year }) => year !== current.year);

  return (
    <section data-v2-band="about-ceremony" className="bg-white text-navy-900">
      <div className="v2-shell section-y">
        <div className="mb-9 grid gap-5 lg:mb-14 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-20">
          <div>
            <p className="v2-index-kicker v2-section-kicker">{t("kicker")}</p>
            <h2 className="mt-3 text-h1 uppercase">{t("title")}</h2>
          </div>
          <p className="max-w-[54ch] text-body-md text-navy-700">{t("description")}</p>
        </div>
        <CeremonyStage about year={current.year} city={current.city[locale]}
          venue={current.venue?.[locale]} status={held ? undefined : event("upcomingLabel")} />
        {other.length > 0 && (
          <div className="mt-8">
            <EditionArchive tall dark={false} heading={tV2("otherYears")} entries={other.map((edition) => ({
              year: edition.year,
              city: edition.city[locale],
              image: edition.image?.src,
              href: `/winners/${edition.year}`,
            }))} />
          </div>
        )}
      </div>
    </section>
  );
}
