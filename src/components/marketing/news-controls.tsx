import { getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { NewsKind, PostCategory } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { newsTopicColors } from "@/lib/website-v2-editorial";

/**
 * Filters and pagination, built entirely from links.
 *
 * **No JavaScript is required for either.** Every filter chip and every page
 * control is an anchor carrying the full query, so the listing works from a
 * pasted URL, survives a refresh, moves correctly under browser back and
 * forward, and is reachable with a keyboard because it is made of links rather
 * than of click handlers.
 *
 * **Changing a filter drops the page.** Staying on page 4 while switching to a
 * category that has two pages is how a reader ends up looking at an empty grid
 * and concluding the site is broken.
 *
 * **Category is the only control.** There was a second row of chips for kind -
 * news, article, interview, event - and the client removed it: two filter rows
 * above a grid is a database query, not a media centre, and the kind is already
 * printed on every card. `?kind=` still filters and is still carried through
 * paging, so a link that names one keeps working; nothing in the interface
 * builds one any more.
 */

export interface NewsQuery {
  kind?: NewsKind;
  category?: string;
  page?: number;
}

export function newsHref(q: NewsQuery): string {
  const params = new URLSearchParams();
  if (q.kind) params.set("kind", q.kind);
  if (q.category) params.set("category", q.category);
  if (q.page && q.page > 1) params.set("page", String(q.page));
  const qs = params.toString();
  return qs ? `/news?${qs}` : "/news";
}

const chip =
  "v2-news-topic-chip inline-flex h-12 items-center gap-2.5 border px-5 font-sans text-[11px] font-bold uppercase tracking-[.07em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const on = "border-navy-900 bg-navy-900 text-cream-50";
const off = "border-navy-900/20 bg-white text-navy-700 hover:border-navy-900/50";

export async function NewsFilters({
  categories,
  current,
  locale,
}: {
  categories: PostCategory[];
  current: NewsQuery;
  locale: Locale;
}) {
  const t = await getTranslations("news");

  return (
    <div className="flex flex-col gap-3">
      <p className="sr-only" id="filter-category">
        {t("filterCategory")}
      </p>
      <ul aria-labelledby="filter-category" className="flex flex-wrap gap-2">
        <li>
          <Link
            href={newsHref({ kind: current.kind })}
            aria-current={!current.category ? "true" : undefined}
            className={cn(chip, !current.category ? on : off)}
          >
            {t("all")}
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              href={newsHref({ kind: current.kind, category: c.slug })}
              aria-current={current.category === c.slug ? "true" : undefined}
              className={cn(chip, current.category === c.slug ? on : off)}
            >
              <span aria-hidden className="size-2.5 shrink-0" style={{backgroundColor:newsTopicColors[c.slug]??"#2123bc"}} />{c.name[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Numbered pages, with the window trimmed around the current one.
 *
 * A listing of six pages shows all six; a listing of forty shows the ends and a
 * window, because a control that wraps onto three lines is not navigation.
 */
export async function NewsPagination({
  page,
  pages,
  current,
}: {
  page: number;
  pages: number;
  current: NewsQuery;
}) {
  const t = await getTranslations("news");
  if (pages <= 1) return null;

  const start = Math.min(Math.max(1, page - 1), Math.max(1, pages - 2));
  const window = new Set<number>(pages <= 5 ? Array.from({ length: pages }, (_, i) => i + 1) : [1, pages, start, start + 1, start + 2]);
  const shown = [...window].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);

  const step =
    "v2-news-page inline-flex min-h-11 min-w-11 items-center justify-center border px-4 font-sans text-coord font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
  const direction = "v2-news-page-direction inline-flex min-h-11 items-center gap-2 font-sans text-coord font-bold uppercase text-navy-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <nav aria-label={t("pagination")} className="v2-news-pagination">
      <p className="sr-only">
        {t("pageOf", { page, pages })}
      </p>

      <div className="v2-news-page-prev">
          {page > 1 ? (
            <Link href={newsHref({ ...current, page: page - 1 })} className={direction} rel="prev">
              <ArrowLeft aria-hidden className="size-3 rtl:-scale-x-100" /> {t("previous")}
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(direction, "opacity-45 hover:no-underline")}>
              <ArrowLeft aria-hidden className="size-3 rtl:-scale-x-100" /> {t("previous")}
            </span>
          )}
      </div>
      <ul className="v2-news-page-numbers flex flex-wrap items-center justify-center gap-2">
        {shown.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            {i > 0 && n - shown[i - 1] > 1 ? (
              <span aria-hidden className="px-1 text-navy-600">…</span>
            ) : null}
            <Link
              href={newsHref({ ...current, page: n })}
              aria-current={n === page ? "page" : undefined}
              aria-label={t("page", { page: n })}
              className={cn(step, n === page ? "border-blue-700 bg-blue-700 text-white" : off)}
            >
              {n}
            </Link>
          </li>
        ))}

      </ul>
      <div className="v2-news-page-next">
          {page < pages ? (
            <Link href={newsHref({ ...current, page: page + 1 })} className={direction} rel="next">
              {t("next")} <ArrowRight aria-hidden className="size-3 rtl:-scale-x-100" />
            </Link>
          ) : (
            <span aria-disabled="true" className={cn(direction, "opacity-45 hover:no-underline")}>
              {t("next")} <ArrowRight aria-hidden className="size-3 rtl:-scale-x-100" />
            </span>
          )}
      </div>
    </nav>
  );
}
