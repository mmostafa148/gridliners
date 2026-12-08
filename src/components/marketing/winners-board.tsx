import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { ProjectPlaceholder } from "@/components/shared/project-placeholder";
import { EmptyState } from "@/components/shared/status-patterns";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { countryName } from "@/lib/display-names";
import { cn } from "@/lib/utils";
import { medalColors, medalPixelLayers } from "@/lib/website-v2-pixels";
import { WinnerTierNav } from "@/components/marketing/winner-tier-nav";
import { V2Kicker } from "@/components/marketing/v2-kicker";
import { designProjectCover } from "@/lib/website-v2-projects";
import type { WinnerTierView, WinnerView } from "@/lib/winners";

const tierColors = {students:"#2fd3c5",freelancers:"#950298",corporate:"#2123bc"};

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
          <div><V2Kicker name="lastEdition" /><h2 className="text-h1 uppercase">{tV2("everyMedal", { year })}</h2></div>
          <p className="max-w-[46ch] text-body-sm text-navy-600">{t("lead")}</p>
        </div>
        <WinnerTierNav label={t("title")} links={tiers.map(tier=>({id:`tier-${tier.tier}`,name:tTier(tier.tier),count:t("tierCount",{medals:tier.medalCount,groups:tier.groupCount}),color:tierColors[tier.tier]}))}/>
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
                  <div key={sub.id} className="v2-ledger-row grid gap-5 border-b border-navy-900/10 py-8" style={{ "--tier-color": tierColors[tier.tier] } as React.CSSProperties}>
                    <div><h4 className="v2-winner-group-label flex items-center gap-3 font-display text-coord uppercase"><span aria-hidden className="size-3 shrink-0 bg-[var(--tier-color)]" />{sub.name[locale]}</h4><p className="mt-2 ps-6 text-caption text-navy-600">{t("medalCount",{count:group.length})}</p></div>
                    <ul className="v2-ledger-cards grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                      {(["gold", "silver", "bronze"] as const).map((level) => {
                        const place = group.find((item) => item.level === level);
                        return (
                          <li key={level}>
                            {place ? (
                              <WinnerCard place={place} locale={locale} medal={t("medalWinner", { medal: t(`level.${place.level}`) })} tier={tTier(tier.tier)} votes={t("votes", { count: place.votes })} />
                            ) : (
                              <div className="v2-pixel-canvas relative aspect-[384/575] overflow-hidden bg-mist p-6 text-sm text-navy-600">
                                <p>{t("medalNotAwarded", { medal: t(`level.${level}`) })}</p>
                                <CompositionPixels layers={[[0,520,55,55,medalColors[level],.3],[55,520,55,55,medalColors[level],.15],[110,520,55,55,medalColors[level],.06],[0,465,55,55,medalColors[level],.12]]} referenceWidth={384} referenceHeight={575} className="pointer-events-none absolute inset-0" />
                              </div>
                            )}
                          </li>
                        );
                      })}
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

function WinnerCard({ place, locale, medal, tier, votes }: { place: WinnerView; locale: Locale; medal: string; tier: string; votes: string }) {
  const cover = designProjectCover(place.slug) ?? place.cover;
  return (
    <Link href={`/projects/${place.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
      <div className="v2-pixel-canvas relative isolate aspect-[384/575] overflow-hidden bg-mist">
        {cover ? (
          <Image src={cover} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 640px) 42vw, 88vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
        ) : (
          <ProjectPlaceholder slug={place.slug} title={place.title} parentId={place.subCategory.parentId} />
        )}
        <CompositionPixels layers={medalPixelLayers(place.level)} referenceWidth={384} referenceHeight={575} className="pointer-events-none absolute inset-0" />
        <div className="v2-home-medal-copy text-white">
          <span className="block text-[max(0.625rem,3.6458cqw)] leading-tight">{place.subCategory.name[locale]} / {tier}</span>
          <span className="v2-medal-name block font-display leading-[1.15] font-bold uppercase">{medal}</span>
        </div>
      </div>
      <p className="mt-3 font-display text-h4 uppercase group-hover:underline"><bdi lang={place.contentLanguage}>{place.title}</bdi></p>
      <p className="mt-1 text-body-sm text-navy-600">{place.maker ? `${place.maker} · ` : ""}{countryName(place.countryCode, locale)} · <span data-public-winner-vote-count>{votes}</span></p>
    </Link>
  );
}
