import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { CardTrack } from "@/components/marketing/card-track";
import { Link } from "@/i18n/navigation";
import { aboutCeremonyPixels, editionPixels, ceremonyPixels } from "@/lib/website-v2-ceremony";
import { cn } from "@/lib/utils";

export function CeremonyStage({ year, city, venue, status, about = false }: {
  year: number;
  city: string;
  venue?: string;
  status?: string;
  about?: boolean;
}) {
  return (
    <div className={cn("relative isolate flex w-full min-w-0 min-h-72 flex-col justify-end overflow-hidden bg-[#0f1c56] p-5 text-white sm:p-7",
      about ? "sm:aspect-[13/6] sm:bg-[#0a1a3c]" : "sm:aspect-[13/5]")}>
      <CompositionPixels layers={about ? aboutCeremonyPixels : ceremonyPixels} referenceWidth={1664}
        referenceHeight={about ? 768 : 640} className="pointer-events-none absolute inset-0 -z-10" />
      <span className="w-fit bg-[#ccff00] px-2 py-1.5 text-[0.625rem] font-bold uppercase tracking-widest text-navy-900 sm:text-xs">
        {year}{status && ` · ${status}`}
      </span>
      <p className="my-2 font-display text-[clamp(2rem,5.3vw,6rem)] leading-none font-bold uppercase">{city}</p>
      {venue && <p className="relative text-xs font-bold uppercase tracking-widest sm:mt-2 sm:text-sm">{venue}</p>}
    </div>
  );
}

export type EditionTile = { year: number; city?: string; image?: string; detail?: string; href: string };

export async function EditionArchive({ entries, heading, dark = true, tall = false }: {
  entries: EditionTile[];
  heading: string;
  dark?: boolean;
  tall?: boolean;
}) {
  const [t, common] = await Promise.all([getTranslations("v2"), getTranslations("common")]);
  if (!entries.length) return null;

  return (
    <div className="v2-edition-track" data-tall={tall || undefined}>
    <CardTrack tone={dark ? "dark" : "light"} prevLabel={common("back")} nextLabel={common("next")}
      heading={<h2 className={cn("v2-index-kicker", tall && "sr-only")}>{heading}</h2>}>
      {entries.map(({ year, city, detail, image, href }, index) => (
        <li key={year} className="relative w-[84%] max-w-[33.333333rem] shrink-0 snap-start md:w-[calc((100%-4rem)/3)]">
          <Link href={href} className={cn("group relative isolate flex min-h-60 flex-col justify-end overflow-hidden bg-navy-950 p-4 text-navy-900 outline-offset-[-4px] focus-visible:outline-2 focus-visible:outline-blue-700 xl:p-8", tall ? "aspect-[533/544]" : "aspect-[533/448]")}>
            {image && <Image src={image} alt="" fill sizes="(min-width: 768px) 29vw, 85vw"
              className="-z-20 object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />}
            <CompositionPixels layers={editionPixels(index, tall)} referenceWidth={533.333333} referenceHeight={tall ? 544 : 448}
              className="pointer-events-none absolute inset-0 -z-10" />
            <div className="v2-edition-copy">
              <p className="text-xs font-bold tracking-widest">{year}</p>
              {city && <h3 className="mt-1 font-display text-[clamp(1.25rem,2.8vw,3.5rem)] leading-none font-bold uppercase">{city}</h3>}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.625rem] font-bold uppercase tracking-widest xl:text-xs">
                {detail && <span>{detail}</span>}
                <span className="flex items-center gap-1">{t("viewEdition")} <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden /></span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </CardTrack>
    </div>
  );
}
