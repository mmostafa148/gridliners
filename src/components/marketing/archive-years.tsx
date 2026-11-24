import { getLocale, getTranslations } from "next-intl/server";

import { EditionArchive } from "@/components/marketing/ceremony-design";
import type { Locale } from "@/i18n/routing";
import type { CeremonyEdition, Cycle } from "@/lib/api/types";
import { ceremonyHeld } from "@/lib/cycle-phase";

export async function ArchiveYears({ years, activeCycle, ceremonies, current }: {
  years: { cycle: Cycle; finalistCount: number }[];
  activeCycle: Cycle;
  ceremonies: CeremonyEdition[];
  current: number;
}) {
  const [locale, t] = await Promise.all([
    getLocale() as Promise<Locale>,
    getTranslations("finalists"),
  ]);
  const other = years.filter(({ cycle }) => cycle.year !== current);
  if (!other.length) return null;

  return (
    <section className="bg-navy-900 text-white">
      <div className="v2-shell pb-14 lg:pb-24">
        <EditionArchive heading={t("archive.otherYears")} entries={other.map(({ cycle, finalistCount }) => {
          const edition = ceremonies.find(({ year }) => year === cycle.year);
          const open = activeCycle.id === cycle.id && activeCycle.phase === "voting";
          return {
            year: cycle.year,
            city: edition?.city[locale],
            image: (ceremonyHeld(cycle) ? edition?.image : edition?.cityImage)?.src,
            detail: open ? t("archive.open") : t("index.finalists", { count: finalistCount }),
            href: `/finalists/${cycle.year}`,
          };
        })} />
      </div>
    </section>
  );
}
