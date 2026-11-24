import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { ProjectPlaceholder } from "@/components/shared/project-placeholder";
import { EmptyState } from "@/components/shared/status-patterns";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { countryName } from "@/lib/display-names";
import { cn } from "@/lib/utils";
import type { PixelLayer } from "@/lib/website-v2-pixels";
import { designProjectCover } from "@/lib/website-v2-projects";
import type { WinnerTierView, WinnerView } from "@/lib/winners";

const medalColors = {
  gold: "#d4a64a",
  silver: "#9ea2ab",
  bronze: "#a96e44",
};

// Each medal uses the same 55px motif, with a 54px centre cell to fill 384px.
const gridX = [0, 55, 110, 165, 219, 274, 329] as const;
const gridY = [355, 410, 465, 520] as const;
const medalCells = [[1, 0.6], [1, 1, 1, 0.8, 0.6, -0.7], [1, 1, 1, 1, 0.75, 0, 0.75], [1, 1, 1, 1, 0, 0.65]];
const medalLayers = Object.fromEntries(
  Object.entries(medalColors).map(([level, color]) => [
    level,
    medalCells.flatMap((row, y) => row.flatMap<PixelLayer>((alpha, x) => alpha
      ? [[gridX[x], gridY[y], x === 3 ? 54 : 55, 55, color, Math.abs(alpha), alpha < 0]]
      : [])),
  ]),
);

export async function WinnersBoard({ tiers, year }: { tiers: WinnerTierView[]; year: number }) {
  const locale = (await getLocale()) as Locale;
  const [tTier, t, tV2] = await Promise.all([
    getTranslations("tier"),
    getTranslations("winners"),
    getTranslations("v2"),
  ]);

  return (
    <section data-v2-band="winner-ledger" className="v2-layout-grid bg-white text-navy-900">
      <div className="v2-shell section-y">
        <div className="flex flex-wrap items-baseline justify-between gap-5">
          <h2 className="text-h1 uppercase">{tV2("everyMedal", { year })}</h2>
          <p className="max-w-[46ch] text-body-sm text-navy-600">{t("lead")}</p>
        </div>
        <nav aria-label={t("title")} className="mt-10 grid gap-2 sm:grid-cols-3">
          {tiers.map((tier, index) => (
            <a key={tier.tier} href={`#tier-${tier.tier}`} className={cn("grid gap-2 p-5 text-start transition-colors hover:bg-navy-900 hover:text-white focus-visible:outline-2", index === 0 ? "bg-navy-900 text-white" : "bg-mist")}>
              <span className="font-display text-coord uppercase">{tTier(tier.tier)}</span>
              <span className="text-caption">{t("tierCount", { medals: tier.medalCount, groups: tier.groupCount })}</span>
            </a>
          ))}
        </nav>
        {tiers.map((tier) => {
          const places = tier.levels.flatMap((level) => level.places);
          const groups = Map.groupBy(places, (place) => place.subCategory.id);
          return (
            <section key={tier.tier} id={`tier-${tier.tier}`} className="mt-16 scroll-mt-28">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-navy-900/15 pb-4">
                <h3 className="flex items-center gap-3 text-h2 uppercase">
                  <span aria-hidden className={cn("size-4", tier.tier === "students" ? "bg-campaign-teal" : tier.tier === "freelancers" ? "bg-campaign-purple" : "bg-blue-700")} />
                  {tTier(tier.tier)}
                </h3>
                <p className="font-display text-coord uppercase">{t("tierCount", { medals: tier.medalCount, groups: tier.groupCount })}</p>
              </div>
              {!places.length ? (
                <EmptyState className="mt-6" title={t("tierEmpty.title")} description={t("tierEmpty.description")} />
              ) : [...groups.values()].map((group) => {
                const sub = group[0].subCategory;
                return (
                  <div key={sub.id} className="v2-ledger-row grid gap-5 border-b border-navy-900/10 py-8">
                    <h4 className="font-display text-coord uppercase">{sub.name[locale]}</h4>
                    <ul className="v2-ledger-cards grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                      {[...group].sort((a, b) => a.rank - b.rank).map((place) => (
                        <li key={place.resultId}>
                          <WinnerCard place={place} locale={locale} medal={t("medalWinner", { medal: t(`level.${place.level}`) })} tier={tTier(tier.tier)} />
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function WinnerCard({ place, locale, medal, tier }: { place: WinnerView; locale: Locale; medal: string; tier: string }) {
  const cover = designProjectCover(place.slug) ?? place.cover;
  return (
    <Link href={`/projects/${place.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
      <div className="v2-pixel-canvas relative isolate aspect-[384/575] overflow-hidden bg-mist">
        {cover ? (
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 42vw, 88vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
        ) : (
          <ProjectPlaceholder slug={place.slug} title={place.title} parentId={place.subCategory.parentId} />
        )}
        <CompositionPixels layers={medalLayers[place.level]} referenceWidth={384} className="pointer-events-none absolute inset-0" />
        <div className="absolute start-[5.2083%] top-[78.9565%] w-[52%] text-navy-950">
          <span className="block text-[max(0.625rem,3.6458cqw)] leading-tight">{place.subCategory.name[locale]} / {tier}</span>
          <span className="mt-1.5 block max-w-[10ch] font-display text-[max(0.75rem,5.7292cqw)] leading-[1.1] font-bold uppercase">{medal}</span>
        </div>
      </div>
      <p className="mt-3 text-h4 group-hover:underline"><bdi lang={place.contentLanguage}>{place.title}</bdi></p>
      <p className="mt-1 text-body-sm text-navy-600">{place.maker ? `${place.maker} · ` : ""}{countryName(place.countryCode, locale)}</p>
    </Link>
  );
}
