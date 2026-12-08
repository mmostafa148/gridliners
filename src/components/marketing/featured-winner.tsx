import { getLocale, getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";
import { CompositionPixels } from "@/components/brand/composition-pixels";
import { medalPixelLayers } from "@/lib/website-v2-pixels";
import Image from "next/image";

import { CardTrack } from "@/components/marketing/card-track";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Entry, GroupResult, HonoraryDesignation, SubCategory } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/**
 * Featured winners.
 *
 * The text field is the supplied artwork, transcribed rather than approximated:
 * winner-card-background-gold.svg is a 7 x 5 grid on a 51.15 unit, and it is
 * rebuilt here as a grid so each card takes its own metal from a class and the
 * type inside it stays real text on a real box. No mosaic on the sheet.
 *
 * Honorary is the black colorway per addendum 1.4, not the teal the deck prints,
 * which is the mislabeled swatch already logged as brand-file errata.
 */

type Sheet = "gold" | "silver" | "bronze" | "honorary";

const SHEET: Record<Sheet, { photo: string; metal: string; ink: string; sub: string }> = {
  // Ink per metal follows MedalBadge, where the pairings are already settled.
  // The artwork specifies the field and carries no type; gold and silver are too
  // light to take white (2.24:1 and 2.6:1), and bronze and black too dark to
  // take navy.
  gold: {
    photo: "/media/winners/gold.webp",
    metal: "bg-gold",
    ink: "text-white",
    sub: "text-white",
  },
  silver: {
    photo: "/media/winners/silver.webp",
    metal: "bg-silver",
    ink: "text-white",
    sub: "text-white",
  },
  bronze: {
    photo: "/media/winners/bronze.webp",
    metal: "bg-bronze",
    ink: "text-white",
    sub: "text-white/90",
  },
  honorary: {
    photo: "/media/winners/honorary.webp",
    metal: "bg-blue-700",
    ink: "text-white",
    sub: "text-white/90",
  },
};

/**
 * The card's text field, transcribed from winner-card-background-gold.svg.
 *
 * The artwork is a 7 x 5 grid on a 51.15 unit: a stepped solid polygon, and
 * eight loose cells around it at four strengths with one on overlay. Rebuilt as
 * a grid rather than shipped as four SVGs, so a card takes its own metal from a
 * class and the type inside it is real text on a real box.
 *
 * Cells are [column, row], zero-indexed from the field's top start corner.
 */
export interface FeaturedWin {
  result: GroupResult;
  entry: Entry;
  subCategory?: SubCategory;
  creator?: string;
}

function Blocks({ sheet, children }: { sheet: Sheet; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0">
      <CompositionPixels layers={medalPixelLayers(sheet)} referenceWidth={384} referenceHeight={575} className="pointer-events-none absolute inset-0" />
      <div className="v2-home-medal-copy">
        {children}
      </div>
    </div>
  );
}

export async function FeaturedWinner({
  wins,
  honorary,
  year,
}: {
  wins: FeaturedWin[];
  /** The fourth sheet. A designation, not a placed result. */
  honorary?: HonoraryDesignation;
  year: number;
}) {
  const locale = (await getLocale()) as Locale;
  const [tWinners, tHonorary] = await Promise.all([
    getTranslations("home.winners"),
    getTranslations("honoraryType"),
  ]);

  if (!wins.length) return null;

  const winnerCards = wins.map(({ result, entry, subCategory, creator }) => {
    const sheet = result.level as Sheet;
    const category = subCategory ? subCategory.name[locale] : "";
    return (
      <li key={result.id} className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)] xl:basis-[calc((100%-4.5rem)/4)]">
        <Link href={`/projects/${entry.slug}`} className="group block">
          <div className="@container relative aspect-[384/575] overflow-hidden bg-[#f3f3f9]">
            <Image
              src={SHEET[sheet].photo}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <Blocks sheet={sheet}>
              <p className={cn("v2-medal-category", SHEET[sheet].sub)}>
                {category} / {tWinners("category")}
              </p>
              {/* Sized off the sheet, not the window, and capped where
                  the longest of the three words fits: BRONZE WINNER
                  needed 153px inside a 131px block before this. */}
              <p
                className={cn(
                  "v2-medal-name font-display font-bold uppercase leading-[1.15]",
                  SHEET[sheet].ink,
                )}
              >
                {tWinners(sheet)}
              </p>
            </Blocks>
          </div>
          <h3 className="mt-5 text-h4 uppercase transition-colors group-hover:text-blue-700">
            {entry.title}
          </h3>
          <p className="mt-1.5 text-body-sm text-navy-600">{creator ?? entry.country}</p>
        </Link>
      </li>
    );
  });

  return (
    <section data-v2-band="home-winners" className="v2-layout-grid overflow-hidden bg-white text-navy-900">
      <div className="v2-shell section-y">
        <CardTrack
          showProgress
          heading={
            <div className="max-w-2xl">
        <V2Kicker name="lastEdition" />
        <h2 className="text-h1 uppercase">{tWinners("title", { year })}</h2>
        <p className="mt-4 text-body-md text-navy-600">{tWinners("description")}</p>
            </div>
          }
          prevLabel={tWinners("prev")}
          nextLabel={tWinners("next")}
          action={<Link href="/winners" className="v2-track-link">{tWinners("link")} <Image src="/media/v2/winners-link-arrow.svg" alt="" width={20} height={20} className="rtl:-scale-x-100" unoptimized /></Link>}
        >
          {winnerCards.slice(0, 3)}

          {/* The fourth sheet. Honorary is a designation rather than a placed
              result: not enterable, never paid, attached to a person or an
              entity, so it takes a subject and a citation where the others take
              a project and a maker. */}
          {honorary ? (
            <li className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)] xl:basis-[calc((100%-4.5rem)/4)]">
              <Link href="/winners" className="group block">
                <div className="@container relative aspect-[384/575] overflow-hidden bg-[#f3f3f9]">
                  <Image
                    src={SHEET.honorary.photo}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <Blocks sheet="honorary">
                    <p className={cn("v2-medal-category", SHEET.honorary.sub)}>
                      {tHonorary(honorary.type)} / {tWinners("designation")}
                    </p>
                    {/* Smaller: HONORARY is eight characters against WINNER's
                        six and will not set at the metals' size in this block. */}
                    <p
                      className={cn(
                        "v2-medal-name font-display font-bold uppercase leading-[1.15]",
                        SHEET.honorary.ink,
                      )}
                    >
                      {tWinners("honorary")}
                    </p>
                  </Blocks>
                </div>

                <h3 className="mt-5 text-h4 transition-colors group-hover:text-blue-700">
                  {honorary.subject.name}
                </h3>
                <p className="mt-1.5 text-body-sm text-navy-600">{honorary.citation[locale]}</p>
              </Link>
            </li>
          ) : null}
          {winnerCards.slice(3)}
        </CardTrack>
      </div>
    </section>
  );
}
