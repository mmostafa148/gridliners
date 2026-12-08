"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useState } from "react";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { CardTrack } from "@/components/marketing/card-track";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { NewsItem } from "@/lib/api/types";
import { interviewPixels } from "@/lib/website-v2-editorial";

const artwork: Record<string, { asset: string; color: string }> = {
  "interview-juror-arabic": { asset: "news-interview-1", color: "#2fd3c5" },
  "interview-mizan-rebrand": { asset: "news-interview-2", color: "#ff6a00" },
  "interview-juror-craft": { asset: "news-interview-3", color: "#ccff00" },
};

export function InterviewStrip({ interviews, locale }: { interviews: NewsItem[]; locale: Locale }) {
  const t = useTranslations("news");
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState<string | null>(null);
  const playing = interviews.find((i) => i.slug === open);

  if (!interviews.length) return null;

  return (
    <section data-v2-band="news-interviews" aria-labelledby="interviews-title" className="bg-navy-900 text-white">
      <div className="v2-shell section-y">
        <CardTrack tone="dark" prevLabel={tCommon("back")} nextLabel={tCommon("next")}
          heading={
            <div>
              <p className="v2-section-kicker v2-index-kicker">{t("interviewsLabel")}</p>
              <h2 id="interviews-title" className="text-h1 uppercase">{t("interviewsTitle")}</h2>
            </div>
          }>
          {interviews.map((item) => {
            const person = item.interview;
            if (!person) return null;
            const art = artwork[item.slug];
            const portrait = art ? `/media/v2/${art.asset}.webp` : item.imageUrl;
            const tone = art?.color ?? "#2fd3c5";

            return (
              <li key={item.slug} className="v2-interview-card w-[85%] shrink-0 snap-start bg-[#162546] text-white sm:w-[calc((100%-1.5rem)/2)] lg:w-[30.7692%]" style={{"--interview-tint":tone} as React.CSSProperties}>
                <div className="relative isolate aspect-[4/3] overflow-hidden bg-navy-950">
                  {portrait && <Image src={portrait} alt="" fill sizes="(min-width: 1024px) 27vw, 85vw" className="-z-10 object-cover" />}
                  <CompositionPixels layers={interviewPixels(tone)} referenceWidth={512} referenceHeight={384}
                    className="pointer-events-none absolute inset-0" />
                  {person.videoUrl && (
                    <button type="button" onClick={() => setOpen(item.slug)}
                      aria-label={`${t("watch")}: ${person.name[locale]}`}
                      className="v2-interview-watch absolute bottom-0 start-0 inline-flex items-center gap-2 text-xs font-bold uppercase text-navy-900 focus-visible:outline-2">
                      {t("interviewLabel")}
                    </button>
                  )}
                </div>

                <div className="v2-interview-caption flex min-h-56 flex-1 flex-col p-6 lg:min-h-[16.6667vw] lg:p-8">
                  <span aria-hidden className="v2-interview-quote leading-none" style={{ color: tone }}>“</span>
                  <blockquote className="mb-6 max-w-[42ch] text-[clamp(1rem,1.1458vw,1.375rem)] font-medium leading-[1.4]">{item.excerpt[locale]}</blockquote>
                  <p className="mt-auto text-h4 uppercase">{person.name[locale]}</p>
                  <p className="mt-1 text-body-sm text-white/75">{person.role[locale]}</p>
                  <Link href={`/news/${item.slug}`}
                    className="mt-4 w-fit self-end font-sans text-coord font-bold uppercase hover:underline focus-visible:outline-2" style={{ color: tone }}>
                    {t("readShort")} <span aria-hidden>↗</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </CardTrack>
      </div>

      <DialogPrimitive.Root open={Boolean(open)} onOpenChange={(v) => setOpen(v ? open : null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-navy-950 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none" />
          <DialogPrimitive.Content
            aria-label={playing?.interview?.name[locale] ?? ""}
            className="fixed inset-0 z-[60] flex flex-col focus:outline-none"
          >
            <DialogPrimitive.Title className="sr-only">
              {playing?.title[locale] ?? ""}
            </DialogPrimitive.Title>
            <div className="flex justify-end p-4">
              <DialogPrimitive.Close
                aria-label={tCommon("close")}
                className="flex size-11 items-center justify-center text-cream-100 transition-colors hover:text-cream-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream-100"
              >
                <X aria-hidden className="size-6" />
              </DialogPrimitive.Close>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center p-4 pt-0">
              {playing?.interview ? (
                /* Mounted with the dialog, so nothing downloads until asked. */
                <video
                  src={playing.interview.videoUrl}
                  poster={playing.interview.posterUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-full max-w-full"
                />
              ) : null}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  );
}
