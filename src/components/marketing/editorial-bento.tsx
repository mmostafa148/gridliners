"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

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

export function EditorialBento({ items, locale, labels, allLabel }: {
  items: NewsItem[];
  locale: Locale;
  labels: Record<NewsKind, string>;
  allLabel?: string;
}) {
  const [kind, setKind] = useState<NewsKind>();
  const t = useTranslations("news");
  const kinds = [...new Set(items.map((item) => item.kind))];
  const shown = (kind ? items.filter((item) => item.kind === kind) : items).slice(0, 4);
  const eventIndex = shown.findIndex((item) => item.kind === "event");
  const magazine = !kind && shown.length === 4 && eventIndex >= 0;
  if (magazine && eventIndex !== 2) shown.splice(2, 0, ...shown.splice(eventIndex, 1));

  return (
    <>
      {allLabel && (
        <div className="mt-7 flex flex-wrap gap-2">
          {[undefined, ...kinds].map((option) => (
            <button
              key={option ?? "all"}
              type="button"
              aria-pressed={kind === option}
              onClick={() => setKind(option)}
              className="min-h-11 border border-navy-900/15 px-4 font-display text-coord uppercase hover:border-blue-700 aria-pressed:bg-navy-900 aria-pressed:text-white"
            >
              {option ? labels[option] : allLabel}
            </button>
          ))}
        </div>
      )}
      <ul className="v2-bento mt-8 grid gap-2" data-count={shown.length} data-magazine={magazine || undefined}>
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
                {src && !calendar && <Image src={src} alt="" fill sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw" className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />}
                {calendar ? (
                  <div aria-hidden className="v2-bento-calendar">
                    {Array.from({ length: 42 }, (_, index) => (
                      <span className={index === calendarDay ? "bg-campaign-lime" : "bg-white/85"} key={index} />
                    ))}
                  </div>
                ) : <div aria-hidden className={cn("absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent", magazine && i !== 1 && "lg:hidden")} />}
                {layers && <CompositionPixels layers={layers}
                  referenceWidth={i === 0 ? 760 : i === 1 ? 376 : 504}
                  referenceHeight={i === 3 ? 248 : 504}
                  className="pointer-events-none absolute inset-0 hidden lg:block" />}
                <div className={cn("v2-bento-copy relative p-5 sm:p-7",
                  i === 0 && "v2-paper-panel max-w-[80%] bg-cream-100 text-navy-900",
                  magazine && i === 3 && "bg-mist text-navy-900 sm:max-w-[65%]")}>
                  <p className="font-display text-coord uppercase">{labels[post.kind]} <span aria-hidden>·</span>{" "}
                    <time dateTime={stamp}>{new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format(eventDate)}</time>
                  </p>
                  <h3 className={cn("mt-3 uppercase", i === 0 ? "text-h3" : "text-h4")}>{post.title[locale]}</h3>
                  {(i === 0 || i === 3) && magazine && <span className="mt-4 block font-display text-coord uppercase">{t("readMore")} →</span>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
