import { getLocale, getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";

import { HomeCategoryTabs } from "@/components/marketing/home-category-tabs";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { ParentCategory } from "@/lib/api/types";

export async function HomeCategories({ parents }: { parents: ParentCategory[] }) {
  const locale = (await getLocale()) as Locale;
  const [t, tHonorary, tCommon] = await Promise.all([
    getTranslations("v2"),
    getTranslations("categories.honorary"),
    getTranslations("common"),
  ]);
  const categories = [...parents].sort((a, b) => a.order - b.order).map((parent) => ({
    id: parent.id,
    title: parent.name[locale],
    description: parent.description[locale],
  }));
  return (
    <section data-v2-band="home-categories" className="bg-blue-700 text-white">
      <div className="v2-shell section-y">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <V2Kicker name="awards" />
            <h2 className="text-h1 uppercase">{t("categoriesTitle")}</h2>
            <p className="mt-4 max-w-[47ch] text-body-md text-white/85">{t("categoriesLead")}</p>
          </div>
          <Link href="/categories" className="font-display text-coord uppercase underline-offset-4 hover:underline">{t("categoriesLink")} ↗</Link>
        </div>
        <HomeCategoryTabs categories={categories} linkLabel={t("categoriesLink")} />
        <Link href={{ pathname: "/categories", hash: "honorary" }} className="flex flex-wrap items-center justify-between gap-4 bg-mist p-5 text-navy-900 hover:bg-white lg:min-h-[6.6667vw] lg:px-10">
          <span className="font-display text-[clamp(1rem,1.0417vw,1.25rem)] font-bold uppercase">{tHonorary("title")}</span>
          <span className="hidden max-w-[60ch] text-body-sm lg:block">{tHonorary("body")}</span>
          <span className="font-sans text-coord font-bold uppercase">{tCommon("viewAll")} <span aria-hidden>→</span></span>
        </Link>
      </div>
    </section>
  );
}
