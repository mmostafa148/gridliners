import Image from "next/image";

import type { Locale } from "@/i18n/routing";
import type { Juror } from "@/lib/api/types";
import { languageName } from "@/lib/display-names";
import { cn } from "@/lib/utils";
import { CompositionPixels } from "@/components/brand/composition-pixels";
import { jurorPixels, jurorPortrait } from "@/lib/website-v2-jury";
import { categoryArtwork } from "@/lib/website-v2-categories";

/**
 * A juror, published as a scope.
 *
 * The card was already most of the way here, and the reason is worth keeping:
 * a face, a name, a job title and a country is a team grid, and every company's
 * team grid looks like it. What makes this page a jury panel rather than a
 * staff page is that each juror is accountable for something specific, so the
 * card carries the parent categories they actually score, named the same way
 * the category sections name them. A reader who met Visual Identity there meets
 * it again on the people who judge it.
 *
 * Now it carries the rest of the scope too: the company they practise at, one
 * paragraph of standing, and the languages they can read an entry in. That last
 * one is real: entries are published in the language they were written in and
 * are never translated (§3.8), so who can read Arabic is a fact about what this
 * panel can judge, not a flag decoration.
 *
 * A server component. There is nothing interactive on it and the page is
 * prerendered, so six cards' worth of JavaScript would buy nothing.
 *
 * **The portrait carried navy plates with the parent codes and no longer does.**
 * The codes were retired site-wide (§1.3 `[map-update]`, 2026-08-25), and names
 * could not simply take their place: "Visual Identity" and "Packaging" laid
 * across a photograph is a caption, not a plate, and the card already names
 * exactly those parents in words a few lines below. What was two spellings of
 * one fact is now one.
 */
export function JurorCard({
  juror,
  locale,
  scopeNames,
  labels,
  className,
}: {
  juror: Juror;
  locale: Locale;
  /** The juror's assigned parents, named. Resolved by the panel, which holds
   *  the taxonomy; the card stays a pure view over one juror. */
  scopeNames: string[];
  /** Passed in rather than read here, so the card stays a pure server view. */
  labels: {
    scope: string;
    languages: string;
    /** `social(name, platform)` builds the link's accessible name. */
    social: (name: string, platform: string) => string;
  };
  className?: string;
}) {
  const name = juror.name[locale];
  const title = juror.title[locale].split(/[,،]\s*/);
  const location = title.length > 1 ? title.pop() : undefined;
  const credit = [title.join(locale === "ar" ? "، " : ", "), juror.company[locale], location].filter(Boolean).join(" · ");

  return (
    <article
      id={juror.id}
      className={cn(
        // A rule over every card, so the row reads as a grid of units rather
        // than six pictures that happen to sit side by side.
        "flex scroll-mt-28 flex-col border-t border-navy-900/20 pt-5",
        className,
      )}
    >
      <div className="v2-juror-image relative aspect-[4/5] overflow-hidden bg-navy-900">
        <Image
          src={jurorPortrait(juror)}
          alt={name}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 44vw, 15vw"
          className="object-cover object-top"
        />
        <CompositionPixels layers={jurorPixels(juror)} referenceWidth={288} referenceHeight={384}
          className="pointer-events-none absolute inset-0" />

      </div>
      <div className="v2-juror-copy">
        <h3 className="text-h4 uppercase">{name}</h3>
        <p className="mt-2 text-body-sm text-white/80">{credit}</p>
        {scopeNames.length > 0 && (
          <dl className="mt-5">
            <dt className="sr-only">{labels.scope}</dt>
            <dd className="flex flex-wrap gap-2">
              {scopeNames.map((scope, index) => (
                <span key={scope} className="inline-flex items-center gap-2 border border-white/20 px-2.5 py-1.5 text-xs font-semibold uppercase">
                  <i aria-hidden className="size-2 shrink-0" style={{ backgroundColor: categoryArtwork[juror.assignedParentCategoryIds[index]]?.color ?? "#ccff00" }} />
                  {scope}
                </span>
              ))}
            </dd>
          </dl>
        )}
        <p className="mt-5 max-w-[42ch] text-body-sm text-white/75">{juror.bio[locale]}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
          <dl className="font-sans text-coord uppercase text-campaign-lime">
            <div className="flex flex-wrap items-baseline gap-2">
              <dt>{labels.languages}</dt>
              <dd className="font-semibold">{juror.languages.map((l) => languageName(l, locale)).join(" · ")}</dd>
            </div>
          </dl>
          {juror.socials.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2">
              {juror.socials.map((social) => (
                  <li key={social.platform}>
                    <a href={social.url} target="_blank" rel="noreferrer noopener"
                      aria-label={labels.social(name, social.platform)}
                      className="inline-flex min-h-9 items-center gap-1.5 px-2 text-xs font-semibold uppercase text-white transition-colors hover:text-campaign-lime focus-visible:outline-2">
                      <span>{social.platform}</span><span aria-hidden>↗</span>
                    </a>
                  </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}
