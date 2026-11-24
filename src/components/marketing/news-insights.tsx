import { getLocale, getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";

import { EditorialBento } from "@/components/marketing/editorial-bento";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { NewsItem } from "@/lib/api/types";

const homeFeature = [
  "in-conversation-karim-daoud",
  "what-verification-actually-checks",
  "portfolio-clinic-august",
  "why-the-coordinate-is-on-the-certificate",
];

export async function NewsInsights({ items }: { items: NewsItem[] }) {
  const locale = (await getLocale()) as Locale;
  const [t, tPost, tNews] = await Promise.all([
    getTranslations("home.news"),
    getTranslations("post"),
    getTranslations("news"),
  ]);
  if (!items.length) return null;

  const curated = homeFeature.flatMap((slug) => items.find((item) => item.slug === slug) ?? []);
  const stories = [...curated, ...items.filter((item) => !curated.includes(item))];

  return (
    <section data-v2-band="home-news" className="bg-white text-navy-900">
      <div className="v2-shell section-y">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <V2Kicker name="journal" />
            <h2 className="text-h1 uppercase">{t("title")}</h2>
            <p className="mt-4 max-w-prose text-body-md text-navy-600">{t("description")}</p>
          </div>
          <Link href="/news" className="font-display text-coord uppercase hover:underline">{t("link")} ↗</Link>
        </div>
        <EditorialBento items={stories} locale={locale}
          labels={{ article: tPost("kind.article"), news: tPost("kind.news"), interview: tPost("kind.interview"), event: tPost("kind.event") }}
          allLabel={tNews("all")}
        />
      </div>
    </section>
  );
}
