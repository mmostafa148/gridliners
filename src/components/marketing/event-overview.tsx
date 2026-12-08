import { getLocale, getTranslations } from "next-intl/server";

import { CeremonyStage } from "@/components/marketing/ceremony-design";
import { CeremonyFrames } from "@/components/marketing/ceremony-frames";
import type { Locale } from "@/i18n/routing";
import type { CeremonyEdition } from "@/lib/api/types";

export async function EventOverview({ edition, held }: {
  edition: CeremonyEdition | null;
  held: boolean;
}) {
  if (!edition) return null;

  const locale = (await getLocale()) as Locale;
  const [t, tV2] = await Promise.all([
    getTranslations("finalists.event"),
    getTranslations("v2"),
  ]);
  const city = edition.city[locale];
  const venue = edition.venue?.[locale];

  return (
    <section data-v2-band="ceremony-overview" className="bg-navy-900 text-white">
      <div className="v2-shell section-y">
        <div className="mb-9 grid gap-5 lg:mb-14 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-20">
          <div>
            <p className="v2-index-kicker v2-section-kicker">{held ? edition.year : t("upcomingLabel")}</p>
            <h2 className="mt-3 text-h1 uppercase">{t("title")}</h2>
          </div>
          <p className="max-w-[54ch] text-body-md text-white/85">{t("lead")}</p>
        </div>
        <CeremonyStage year={edition.year} city={city} venue={venue} status={held ? undefined : t("upcomingLabel")} />
        {held && edition.videoUrl && (
          <figure className="mt-8">
            <video controls preload="metadata" className="aspect-video w-full bg-navy-950" src={edition.videoUrl} />
            <figcaption className="mt-3 text-coord uppercase text-white/85">{t("filmLabel")}</figcaption>
          </figure>
        )}
        {held && edition.image && (
          <details className="mt-5">
            <summary className="w-fit cursor-pointer py-2 font-semibold">{tV2("ceremonyPhotos")}</summary>
            <CeremonyFrames frames={[edition.image, ...edition.gallery]} city={city}
              caption={<p className="text-display-md text-cream-50">{city}</p>} />
          </details>
        )}
      </div>
    </section>
  );
}
