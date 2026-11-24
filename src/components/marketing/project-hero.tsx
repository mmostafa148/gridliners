import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { InteriorHero } from "@/components/marketing/interior-hero";
import { HeroVoteAction, HeroVoteCount } from "@/components/marketing/project-vote";
import { ProjectPlaceholder } from "@/components/shared/project-placeholder";
import type { Locale } from "@/i18n/routing";
import type { AwardLevel, ContentLanguage, SubCategory, Tier } from "@/lib/api/types";
import { heroFilmFor } from "@/lib/hero-media";
import type { ProjectImage } from "@/lib/project-media";
import { cn } from "@/lib/utils";
import { designProjectCover } from "@/lib/website-v2-projects";

const METAL: Record<"gold" | "silver" | "bronze", string> = {
  gold: "bg-gold text-navy-900",
  silver: "bg-silver text-navy-900",
  bronze: "bg-bronze text-white",
};

export async function ProjectHero({
  slug,
  cover,
  title,
  contentLanguage,
  contentDir,
  year,
  maker,
  country,
  tier,
  subCategories,
  medals,
  externalUrl,
  locale,
}: {
  slug: string;
  cover: ProjectImage | null;
  title: string;
  contentLanguage: ContentLanguage;
  contentDir: "ltr" | "rtl";
  year: number;
  maker: string | null;
  country: string;
  tier: Tier;
  subCategories: SubCategory[];
  /** Awarded medals, so a finished project still opens on something to see. */
  medals: Exclude<AwardLevel, "did_not_place">[];
  /** The entrant's own address for the work, if they published one. */
  externalUrl: string | null;
  locale: Locale;
}) {
  const [t, tTier, tLevel] = await Promise.all([
    getTranslations("project"),
    getTranslations("tier"),
    getTranslations("winners.level"),
  ]);

  const film = heroFilmFor(slug);
  const coverSrc = cover?.kind === "file" ? cover.src : designProjectCover(slug);
  const backdrop = film ? (
    <video autoPlay muted loop playsInline poster={coverSrc ?? undefined} className="size-full object-cover">
      <source src={film} type="video/mp4" />
    </video>
  ) : !coverSrc ? (
    <ProjectPlaceholder slug={slug} title={title} parentId={subCategories[0]?.parentId ?? ""} className="interior-hero-placeholder" />
  ) : null;

  return (
    <InteriorHero
      layout="detail"
      project
      portrait={!film && Boolean(coverSrc) && (cover?.kind !== "file" || cover.height > cover.width)}
      back={{ href: `/finalists/${year}`, label: t("breadcrumbLabel") }}
      eyebrow={t("breadcrumb", { year })}
      title={<bdi lang={contentLanguage} dir={contentDir}>{title}</bdi>}
      image={!film && coverSrc ? { src: coverSrc, position: "center 35%" } : undefined}
      artwork={backdrop}
    >
      <p className="mt-3 text-body-md text-white/95">
        {[maker && t("by", { name: maker }), country].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-display text-coord uppercase text-white/90">
        <span>{tTier(tier)}</span>
        {subCategories.map((sub) => (
          <span key={sub.id} className="flex items-center gap-x-3">
            <span aria-hidden>·</span>
            {sub.name[locale]}
          </span>
        ))}
      </p>
      {medals.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {medals.map((medal) => (
            <span key={medal} className={cn("px-4 py-2 font-display text-coord uppercase", METAL[medal])}>
              {tLevel(medal)}
            </span>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-white/30 pt-4">
        <HeroVoteCount />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <HeroVoteAction />
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2.5 border border-white/55 px-4 font-display text-coord uppercase text-white transition-colors hover:bg-white hover:text-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("viewProject")}
              <ArrowUpRight aria-hidden strokeWidth={2.5} className="size-4 rtl:-scale-x-100" />
            </a>
          )}
        </div>
      </div>
    </InteriorHero>
  );
}
