import { getLocale, getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";
import { jurorPortrait, juryProfilePixels } from "@/lib/website-v2-jury";
import Image from "next/image";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { CardTrack } from "@/components/marketing/card-track";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Juror, ParentCategory } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/**
 * Jury highlights.
 *
 * The V2 home design previews four jurors, with the full panel available on
 * its own page. The track provides touch navigation on narrower screens.
 *
 * Hovering or focusing a portrait reveals the teal pixel profile panel from
 * the Website V2 design. The link remains available on touch screens.
 *
 * The controls are the dark tone, and the section's link is given the same
 * treatment by hand: the outline variant is a light box and would be a hole in
 * a navy section.
 */
export async function JuryHighlights({
  jurors,
  parentCategories,
  year,
}: {
  jurors: Juror[];
  parentCategories: ParentCategory[];
  year: number;
}) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("home.juryHighlights");

  if (!jurors.length) return null;

  const categoryName = new Map(parentCategories.map((c) => [c.id, c.name[locale]]));

  return (
    // One provider for the section rather than one per chip: they share a
    // delay and only one tooltip is ever open.
    <TooltipProvider delayDuration={120}>
      <section data-v2-band="home-jury" className="bg-navy-900 text-white">
        <div className="v2-shell section-y">
          <CardTrack
            tone="dark"
            prevLabel={t("prev")}
            nextLabel={t("next")}
            heading={
              <div className="v2-wide-track-heading">
                <V2Kicker name="jury" suffix={String(year)} />
                <h2 className="text-h1 uppercase text-white">{t("title")}</h2>
                <p className="mt-4 text-body-md text-white/75">{t("description")}</p>
              </div>
            }
            action={
              <Button
                asChild
                variant="outline"
                size="cta"
                className="v2-jury-full-panel border-white bg-transparent text-white hover:bg-white hover:text-navy-900"
              >
                <Link href="/jury-panel">{t("link")}</Link>
              </Button>
            }
          >
            {jurors.slice(0, 4).map((juror) => (
              <li
                key={juror.id}
                className={cn(
                  "v2-home-juror group shrink-0 snap-start",
                  "basis-[78%] sm:basis-[calc((100%-1.5rem)/2)]",
                  "lg:basis-[calc((100%-3rem)/3)] xl:basis-[calc((100%-4.5rem)/4)]",
                )}
              >
                <div className="v2-home-juror-portrait relative aspect-[4/5] overflow-hidden bg-navy-900">
                  <Image
                    src={jurorPortrait(juror)}
                    alt={juror.name[locale]}
                    fill
                    sizes="(max-width: 640px) 78vw, (max-width: 1280px) 45vw, 24vw"
                    className="object-cover object-top"
                  />
                  <Link
                    href={{ pathname: "/jury-panel", hash: juror.id }}
                    aria-label={`${t("viewProfile")}: ${juror.name[locale]}`}
                    className="v2-jury-profile absolute inset-0"
                  >
                    <div className="v2-jury-hover absolute inset-0" aria-hidden>
                      <CompositionPixels layers={juryProfilePixels} referenceWidth={392} referenceHeight={490}
                        className="absolute inset-0 pointer-events-none" />
                      <span className="v2-jury-hover-label">
                        {t("viewProfile")}
                        <Image src="/media/v2/juror-profile-arrow.svg" alt="" width={22} height={22} unoptimized
                          className="shrink-0 rtl:-scale-x-100" />
                      </span>
                    </div>
                  </Link>
                </div>

                <div className="v2-home-juror-copy">
                  <h3 className="text-h4 uppercase text-white">{juror.name[locale]}</h3>
                  <p className="mt-1.5 text-body-sm text-white/75">{juror.title[locale]}</p>
                </div>

                {/* Two letters are only shorthand if you already know them, and
                    this section sits above the categories that teach them. The
                    name is on the chip for anything reading the page aloud, and
                    on hover for anything looking at it. */}
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {juror.assignedParentCategoryIds.map((id) => (
                    <li key={id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                          // relative, for the sr-only name inside it. sr-only is
                          // position:absolute with no insets, so its containing
                          // block is the nearest positioned ancestor: with none
                          // inside the track it resolved outside the scroller,
                          // escaped the clipping, and sat at its static x on the
                          // last card. That gave the whole document 367px of
                          // horizontal scroll pointing at nothing.
                          className="relative block cursor-default border border-white/50 px-2 py-1 font-sans text-[10px] font-bold uppercase tracking-wide text-white transition-colors hover:border-white"
                        >
                            {categoryName.get(id) ?? id}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent
                          // Light, square, and on the display face. The default is
                          // bg-foreground, which on this section is navy on navy;
                          // the arrow is styled with it or it stays dark.
                          className="rounded-none bg-cream-100 font-display text-coord uppercase text-navy-900 [&_svg]:bg-cream-100 [&_svg]:fill-cream-100"
                        >
                          {categoryName.get(id) ?? id}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </CardTrack>
        </div>
      </section>
    </TooltipProvider>
  );
}
