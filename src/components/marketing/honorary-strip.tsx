import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { ProjectPlaceholder } from "@/components/shared/project-placeholder";
import { CompositionPixels } from "@/components/brand/composition-pixels";
import type { Locale } from "@/i18n/routing";
import type { HonoraryDesignation, HonoraryDesignationOption } from "@/lib/api/types";

const designArt: Record<string, string> = {
  "hon-2025-001": "/media/v2/award-salma.webp",
  "hon-2025-002": "/media/v2/award-qamar.webp",
};

export async function HonoraryStrip({ designations, options }: {
  designations: HonoraryDesignation[];
  options: HonoraryDesignationOption[];
}) {
  if (!designations.length) return null;
  const locale = (await getLocale()) as Locale;
  const [t, v2] = await Promise.all([
    getTranslations("winners.honorary"),
    getTranslations("v2"),
  ]);

  const taxonomy = new Map(options.map((option) => [option.id, option]));
  const ordered = [...designations].sort(
    (a, b) => (taxonomy.get(a.type)?.order ?? 99) - (taxonomy.get(b.type)?.order ?? 99),
  );

  return (
    <section data-v2-band="winner-honorary" className="bg-v2-cream text-navy-900">
      <div className="v2-shell section-y">
        <div className="mb-8 grid gap-5 md:mb-12 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-20">
          <div>
            <p className="v2-index-kicker">{t("title")}</p>
            <h2 className="mt-3 text-h1 uppercase">{v2("specialAwards")}</h2>
          </div>
          <p className="max-w-[52ch] text-body-md text-navy-700">{t("lead")}</p>
        </div>
        <ul className="v2-special-awards grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {ordered.map((designation) => (
            <li key={designation.id}>
              <article data-honorary={designation.type} className="flex h-full flex-col bg-white">
                <div className="relative isolate aspect-[4/3] overflow-hidden bg-navy-950">
                  {designArt[designation.id] ? (
                    <Image src={designArt[designation.id]} alt="" fill sizes="(min-width: 1024px) 28vw, (min-width: 640px) 42vw, 87vw"
                      className="-z-10 object-cover" />
                  ) : (
                    <ProjectPlaceholder slug={designation.id} title={designation.subject.name} parentId="" className="absolute inset-0 -z-10" />
                  )}
                  <CompositionPixels layers={[[0,320,256,64,"#d4a64a"],[256,320,64,64,"#d4a64a"],[128,256,64,64,"#d4a64a"],[0,256,64,64,"#d4a64a"],[320,320,64,64,"#d4a64a"],[64,256,64,64,"#d4a64a"],[192,256,64,64,"#cfc3b0"]]} referenceWidth={512} referenceHeight={384} className="pointer-events-none absolute inset-0" />
                  <div className="v2-honorary-medal-label absolute bottom-0 start-0 flex items-center">
                    <p className="text-xs font-bold tracking-wide uppercase text-navy-900">
                      {taxonomy.get(designation.type)?.name[locale] ?? designation.type}
                    </p>
                  </div>
                </div>
                <div className="p-5 xl:p-7">
                  <p className="text-coord uppercase text-navy-600">{t(`subject.${designation.subject.kind}`)}</p>
                  <h3 className="mt-2 text-h3 uppercase">{designation.subject.name}</h3>
                  <p className="mt-2 text-body-sm text-navy-700">{designation.citation[locale]}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
