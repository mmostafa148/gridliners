"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useLayoutEffect, useRef, useState } from "react";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { NewsItem, NewsKind } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { bentoFeature, bentoSmall, bentoTall } from "@/lib/website-v2-editorial";

const COVER: Record<string, string> = {
  "in-conversation-karim-daoud": "home-news-a",
  "what-verification-actually-checks": "home-news-b",
  "why-the-coordinate-is-on-the-certificate": "home-news-d",
  "interview-juror-arabic": "news-latest-a",
  "resubmitting-work": "news-latest-b",
  "what-a-withheld-place-means": "news-latest-d",
};

const HOME_FILTERS = ["all", "interview", "event", "news"] as const;
type HomeFilter = (typeof HOME_FILTERS)[number];
type HomeFilterLabels = Record<HomeFilter, string> & { link: string; group: string };

function HomeNewsFilters({
  active, labels, onSelect, resultsId,
}: {
  active: HomeFilter;
  labels: HomeFilterLabels;
  onSelect: (filter: HomeFilter) => void;
  resultsId: string;
}) {
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const sync = () => {
      const selected = el.querySelector<HTMLButtonElement>("[aria-pressed=true]");
      if (!selected) return;
      const trackBox = el.getBoundingClientRect();
      const box = selected.getBoundingClientRect();
      const rtl = getComputedStyle(el).direction === "rtl";
      // The indicator lives in the same scrolling track. Measure from its
      // logical start, so RTL and a horizontally scrolled row need no special
      // scroll offsets.
      const offset = rtl ? box.right - trackBox.right : box.left - trackBox.left;
      el.style.setProperty("--news-indicator-offset", `${offset}px`);
      el.style.setProperty("--news-indicator-width", String(box.width));
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    el.querySelectorAll("button").forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [active]);

  return (
    <div className="v2-news-controls">
      <div className="v2-news-tab-scroll">
        <div ref={track} role="group" aria-label={labels.group} className="v2-news-tablist">
          {HOME_FILTERS.map((filter) => (
            <button
              className="v2-news-tab"
              type="button"
              key={filter}
              aria-pressed={active === filter}
              aria-controls={resultsId}
              onClick={() => onSelect(filter)}
            >
              {labels[filter]}
            </button>
          ))}
          <span aria-hidden className="v2-news-active-pixel" />
          <span aria-hidden className="v2-news-active-line" />
        </div>
      </div>
      <Link href="/news" className="v2-news-all-link">
        {labels.link}
        <Image src="/media/v2/news-tab-arrow.svg" alt="" width={20} height={20} unoptimized className="shrink-0 rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

export function EditorialBento({ items, locale, labels, homeFilters }: {
  items: NewsItem[];
  locale: Locale;
  labels: Record<NewsKind, string>;
  homeFilters?: HomeFilterLabels;
}) {
  const [filter, setFilter] = useState<HomeFilter>("all");
  const resultsId = useId();
  const t = useTranslations("news");
  const tPost = useTranslations("post");
  const shown = (filter === "all" ? items : items.filter((item) => item.kind === filter)).slice(0, 4);
  const eventIndex = shown.findIndex((item) => item.kind === "event");
  const magazine = filter === "all" && shown.length === 4 && eventIndex >= 0;
  if (magazine && eventIndex !== 2) shown.splice(2, 0, ...shown.splice(eventIndex, 1));

  return (
    <>
      {homeFilters && (
        <HomeNewsFilters active={filter} labels={homeFilters} onSelect={setFilter} resultsId={resultsId} />
      )}
      <ul id={resultsId} className={cn("v2-bento grid gap-2", homeFilters ? "v2-home-news-results" : "mt-8")} data-count={shown.length} data-magazine={magazine || undefined}>
        {shown.map((post, i) => {
          const asset = COVER[post.slug];
          const src = asset ? `/media/v2/${asset}.webp` : post.imageUrl;
          const calendar = magazine && i === 2;
          const stamp = post.startsAt ?? post.publishedAt;
          const eventDate = new Date(stamp);
          const dayOffset = new Date(Date.UTC(eventDate.getUTCFullYear(), eventDate.getUTCMonth(), 1)).getUTCDay();
          const calendarDay = dayOffset + eventDate.getUTCDate() - 1;
          const layers = magazine ? i === 0 ? bentoFeature : i === 1 ? bentoTall : i === 3 ? bentoSmall : null : null;
          return (
            <li key={post.id} className="relative min-w-0" data-bento-slot={magazine ? i : undefined}>
              <Link href={`/news/${post.slug}`} className={cn("group relative isolate flex h-full min-h-48 flex-col justify-end overflow-hidden text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700", calendar ? "bg-blue-700" : "bg-navy-900")}>
                {src && !calendar && <Image src={src} alt="" fill sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]" />}
                {calendar ? (
                  <>
                  <span className="v2-bento-month">{new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}).format(eventDate)}</span>
                  <div aria-hidden className="v2-bento-calendar">
                    {Array.from({ length: 42 }, (_, index) => (
                      <span key={index} style={{ backgroundColor: index === calendarDay ? "#ccff00" : index < calendarDay ? "#6465d0" : "#3c3dc4" }} />
                    ))}
                  </div></>
                ) : <div aria-hidden className={cn("absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent", magazine && i !== 1 && "lg:hidden")} />}
                {layers && <CompositionPixels layers={layers}
                  referenceWidth={i === 0 ? 760 : i === 1 ? 376 : 504}
                  referenceHeight={i === 3 ? 248 : 504}
                  className="v2-bento-pixels pointer-events-none absolute inset-0 hidden lg:block" />}
                <div className={cn("v2-bento-copy relative p-5 sm:p-7",
                  i === 0 && "v2-paper-panel max-w-[80%] bg-cream-100 text-navy-900",
                  magazine && i === 3 && "bg-mist text-navy-900 sm:max-w-[65%]")}>
                  <p className="v2-bento-meta font-sans text-coord uppercase"><span className="v2-bento-tag">{labels[post.kind]}{calendar && post.venue?.en === "Online" && ` · ${post.venue[locale]}`}</span> <span aria-hidden className="v2-bento-meta-dot">·</span>{" "}
                    {!calendar && <time dateTime={stamp}>{new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(eventDate)}{i === 1 && post.readMinutes ? ` · ${tPost("readTime", { minutes: post.readMinutes })}` : ""}</time>}
                  </p>
                  <h3 className={cn("mt-3 uppercase", i === 0 ? "text-h3" : "text-h4")}>{post.title[locale]}</h3>
                  {calendar && <time className="v2-bento-event-date mt-3 block text-xs text-white/80" dateTime={stamp}>{new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "Asia/Dubai" }).format(eventDate)} · {new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Dubai" }).format(eventDate)} GST</time>}
                  {(i === 0 || i === 3 || calendar) && magazine && <span className="v2-bento-read mt-4 block font-sans text-coord uppercase">{calendar?t("saveTheDate"):i===0 && post.kind==="interview"?t("watch"):t("readMore")} →</span>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {!shown.length && <p role="status" className="py-8 text-body-md text-navy-600">{t("empty")}</p>}
    </>
  );
}
