import { ArrowRight } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import { V2Kicker } from "@/components/marketing/v2-kicker";
import { CompositionPixels } from "@/components/brand/composition-pixels";
import { feeHeaderPixels, refundPixels } from "@/lib/website-v2-pixels";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type {
  Cycle,
  PricingConfig,
  PricingWindow,
  SubCategory,
} from "@/lib/api/types";
import { PRICING_WINDOWS, TIERS } from "@/lib/api/types";
import { currentPricingWindow } from "@/lib/cycle-phase";
import { usd } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * What an entry costs — the whole of it, in one section.
 *
 * This was four: an eligibility strip, a price matrix, an add-ons note and a
 * fees explainer. They were one answer to one question broken into four
 * headings, and the seams showed — the tier names were stated twice, every
 * "entry from" floor was a number already in the matrix beneath it, and the
 * add-on fee sat in the pricing section while the loyalty discount that
 * modifies the same number sat in the next one.
 *
 * So the section is built the way the money actually works, in three movements:
 *
 *  1. **The price.** Tier-first, because the question a reader arrives with is
 *     "I am a freelancer, what does this cost me". A tier is a column and its
 *     three windows are rows inside it, so each column is self-contained and
 *     nothing has to be read across a header.
 *  2. **What changes it.** The three things that move that number, each marked
 *     with the direction it moves in: an add-on is the only one that adds, and
 *     loyalty and promo are the two that take away. The sign is not decoration
 *     — it is the one fact these three items do not otherwise state, and it is
 *     why they belong in a row together at all.
 *  3. **What does not come back.** Refunds, held apart from the modifiers,
 *     because it is a policy rather than a lever and reading it as a third
 *     discount would be worse than not reading it.
 *
 * Three surfaces carry that: navy for the price, mist for the levers, the
 * section's own white for the policy. A reader can see the shape of the answer
 * before reading a word of it.
 *
 * Each tier carries a mark from `lucide-react`, which is already a dependency
 * here and ISC-licensed with no attribution to carry. They identify rather than
 * rank — a student, a person working alone, an organisation — which is the
 * actual distinction between the three and the only thing a mark here may say.
 * The tiers are peers, so anything implying seniority or scale would be a lie
 * dressed as decoration.
 *
 * Each plate's foot breaks into the page rather than stopping on a ruled edge —
 * cells in the section's own ground, solid along the bottom and thinning
 * upward, so the navy dissolves into the page. It is the motif working
 * subtractively, and it is the one place in this section where the identity
 * gets to be structural rather than typographic. Seeded per tier, so three
 * edges break three different ways.
 *
 * **This drops the price `<table>`, deliberately.** The matrix was real table
 * markup so a screen reader could say "this cell is the crossing of that row
 * and that column", which is right for a matrix and the wrong shape for a
 * tier-first layout. Each tier is now a heading with a definition list under
 * it — window is the term, price is the definition — which is what the old
 * layout already did below `sm`. Comparing tiers costs a heading jump instead
 * of a column scan.
 *
 * **The three tiers are peers, not a ladder.** Entries are only ever ranked
 * against others in the same tier, so nothing may imply an order: equal
 * columns, equal type, equal weight, and no ascending device however neatly
 * 100/200/400 would sit on one.
 *
 * Loyalty is rendered from `loyaltyRules`, including its wording: each rule
 * carries its own bilingual label in the fixture, so a table that is
 * admin-configurable does not need a second, hand-written copy of itself in
 * the message files that would drift the first time a threshold moves.
 *
 * Refunds are a summary, not the policy. Four lines: the two a reader needs
 * before paying, and the two that answer the questions people actually ask
 * afterwards. `/terms` carries the rest, and the link says so rather than
 * pretending this is all of it.
 *
 * The live window is resolved from the cycle rather than assumed, and the
 * `null` branch is the normal one for most of the year: `currentPricingWindow`
 * returns nothing outside the participation period, and this page is read
 * mostly when submissions are closed. Nothing is marked then, and a line says
 * why rather than leaving a reader to guess which price applies to them.
 *
 * Dates render in UTC, the zone the windows are authored in. A window ends at
 * 23:59:59Z and the app displays in Asia/Dubai, so formatting locally rolled
 * the early-bird close from 14 Dec to the 15th and pushed late past the cycle's
 * own end. Starts are 00:00:00Z and survive the shift, which is why only half
 * the dates ever looked wrong.
 */
/**
 * One mark per tier, from `lucide-react` — already a dependency, so no new
 * package, and ISC-licensed with no attribution to carry.
 *
 * They identify rather than rank: a student, a person working alone, an
 * organisation. That is the actual distinction between the three, and it is
 * the only thing a mark here may say — the tiers are peers, and anything
 * implying seniority or scale would be a lie dressed as decoration.
 *
 * Set at 1.5 stroke rather than lucide's default 2: at 40px the default reads
 * heavy against Presicav, which is a wide face with fine joins.
 */
/**
 * One seed per tier, so each plate's foot breaks its own way and always the
 * same way. Fixed rather than hashed from the tier string, because a hash
 * would silently redraw all three the day a tier is renamed.
 */


export async function EntryCost({
  cycle,
  basePrices,
  loyaltyRules,
  subCategories,
}: {
  cycle: Cycle;
  basePrices: PricingConfig["basePrices"];
  loyaltyRules: PricingConfig["loyaltyRules"];
  subCategories: SubCategory[];
}) {
  const [tTiers, tPricing, tFees, tTier, tWindow, tCommon, tNav, locale, format] =
    await Promise.all([
      getTranslations("enter.eligibility"),
      getTranslations("enter.pricing"),
      getTranslations("enter.fees"),
      getTranslations("tier"),
      getTranslations("pricingWindow"),
      getTranslations("common"),
      getTranslations("nav"),
      getLocale() as Promise<Locale>,
      getFormatter(),
    ]);

  const live = currentPricingWindow(cycle, new Date());

  const range = (window: PricingWindow) => {
    const { start, end } = cycle.submissionWindows[window];
    return format.dateTimeRange(new Date(start), new Date(end), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  };

  const fees = subCategories.map((sub) => sub.additionalFeeUsd);
  const refunds = ["refund1", "refund2", "refund3"] as const;

  // `id` only, so the header's Awards menu can point at fees rather than at the
  // top of the page. Nothing here changes but the anchor and its rail clearance.
  return (
    <>
    <section data-v2-band="entry-cost" id="fees" className="scroll-mt-[calc(var(--chrome-h)+2rem)] bg-mist text-navy-900">
      <div className="v2-shell section-y">
        <V2Kicker name="fees" />
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-12 lg:items-end">
          <h2 className="text-h1 text-balance uppercase lg:col-span-5">
            {tTiers("title")}
          </h2>
          <div className="v2-fee-summary lg:col-span-6 lg:col-start-7">
            <p className="max-w-[640px] text-body-sm text-navy-600">
              {!live && <>{tPricing("closedNote")} </>}{tCommon("currencyNote")}. {tTiers("proofSummary")}
            </p>
          </div>
        </div>

        {/* ---- 1. The price ------------------------------------------------
            Three plates with air between them, not one plate ruled into
            thirds. A tier is a thing a reader picks between; separate objects
            say that, where interior hairlines said "three parts of one table".

            Each plate carries its own dissolving foot, seeded from its tier, so
            three edges break three different ways. One dissolve across a
            shared plate could not survive the split, and three copies of the
            same one would read as a repeat. */}
        <div className="v2-fee-grid mt-12 grid gap-6 md:grid-cols-3 lg:mt-16">
          {TIERS.map((tier) => (
            <div
              key={tier}
              className="v2-fee-card relative overflow-hidden bg-white text-navy-900"
            >
              <div className="v2-fee-header relative isolate overflow-hidden text-white">
                <CompositionPixels layers={feeHeaderPixels[tier]} referenceWidth={512} referenceHeight={128} className="pointer-events-none absolute inset-0 -z-10" />
                {/* Plain, not on a filled block. The levers below already use a
                    filled square to carry their sign, and repeating that
                    treatment here would make a tier look like a fourth thing
                    that moves the price. */}

                {/* A two-line floor on the name. "Companies / Agencies" wraps
                    while the other two do not, which pushed a whole column of
                    prices 42px out of line with its neighbours. */}
                <h3 className="v2-fee-name uppercase">
                  {tTier(tier)}
                </h3>

                <p className="v2-fee-description mt-2 text-body-sm">
                  {tFees(`tierProof.${tier}`)}
                </p>

                {/* Price-led rows. The number is what a reader came for, so it
                    leads its row at data scale and the window it applies to is
                    the label attached to it. */}
              </div>
                <dl className="px-6 py-2">
                  {PRICING_WINDOWS.map((window) => (
                    <div
                      key={window}
                      className={cn(
                        "flex items-baseline justify-between gap-4 border-b border-navy-900/10 py-4 last:border-0",
                        // The live window is marked by weight and by its own
                        // chip, never by a wash: a warm tint at low alpha over
                        // navy goes muddy the same way it did over the route's
                        // cool near-white.
                        window === live && "border-t-gold-deep",
                      )}
                    >
                      <dd
                        className={cn(
                          // `min-w`, never `w`. A fixed 4.5ch holds "$650" and
                          // does not hold "‏650 US$" — Arabic renders the
                          // currency after the figure, so the price overflowed
                          // its own box and sat on top of the window name.
                          "order-last shrink-0 font-data text-h3 leading-none tabular-nums",
                          window === live ? "text-blue-700" : "text-navy-900",
                        )}
                      >
                        {usd(format, basePrices[tier][window])}
                      </dd>
                      <dt className="min-w-0">
                        <span
                          className={cn(
                            "flex flex-wrap items-center gap-2 font-display text-coord uppercase",
                            window === live ? "text-blue-700" : "text-navy-900",
                          )}
                        >
                          {tWindow(window)}
                          {window === live ? (
                            <span className="bg-gold-deep px-2 py-0.5 text-cream-50">
                              {tPricing("now")}
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1.5 block font-data text-caption text-navy-600">
                          {range(window)}
                        </span>
                      </dt>
                    </div>
                  ))}
                </dl>
            </div>
          ))}
        </div>

        {/* ---- 2 and 3. The notes ------------------------------------------
            Everything below the plate is an appendix to it, and reads like
            one. It was a tinted plate of its own carrying three padded boxes
            and a headed refunds block, which gave footnote-level information
            the same weight as the prices it annotates — two plates competing
            where there is one answer and its small print.

            No plate, no boxes, no filled sign blocks: ruled bands on the
            section's own ground, small type, one column per note. The rules
            separate the two kinds of note; nothing else is drawn. */}
      </div>
    </section>
    <section data-v2-band="entry-discounts" className="v2-pricing-notes bg-navy-900 text-white">
      <div className="v2-shell section-y">
        <V2Kicker name="discounts" />
        <h2 className="text-h1 uppercase">{tFees("title")}</h2>
        <div className="mt-9 grid gap-8 lg:mt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <div className="space-y-8">
            <div className="text-white">
              <h3 className="font-sans text-sm font-semibold uppercase text-white/70">{tPricing("addOnsTitle")}</h3>
              {fees.length > 0 && <p className="mt-3 font-display text-[clamp(1.5rem,2.0833vw,2.5rem)] font-bold text-campaign-lime uppercase">
                {tPricing("addOnsRange", {
                  min: usd(format, Math.min(...fees)),
                  max: usd(format, Math.max(...fees)),
                })}
              </p>}
              <p className="mt-3 max-w-[55ch] text-body-sm">{tPricing("addOnsBody")}</p>
              <Link href="/categories" className="mt-5 inline-flex min-h-11 items-center gap-2 font-display text-coord uppercase underline-offset-4 hover:underline">
                {tNav("categories")} {tPricing("andFees")}
                <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold uppercase text-white/70">{tFees("loyaltyTitle")}</h3>
              <dl className="mt-3 divide-y divide-white/15">
                {[...loyaltyRules]
                  .sort(
                    (a, b) => a.fromSubmissionNumber - b.fromSubmissionNumber,
                  )
                  .map((rule) => (
                    <div key={rule.id} className="flex items-baseline gap-4 py-3">
                      <span aria-hidden className="v2-loyalty-pixels">{Array.from({length: 3},(_,i)=><i data-active={i < Math.max(1,Math.min(3,Math.round(rule.percentOff/5)))} key={i}/>)}</span>
                      <dt className="order-last ms-auto font-display text-h4 font-bold tabular-nums text-white">
                        {rule.percentOff}%
                      </dt>
                      <dd className="text-body-lg">
                        {rule.label[locale]}
                      </dd>
                    </div>
                  ))}
              </dl>
            </div>

            <div>
              <p className="mt-3 max-w-[640px] text-body-sm text-white/85">{tFees("promoBody")}</p>
            </div>
          </div>

          <div className="v2-refund v2-pixel-canvas relative isolate flex min-h-80 flex-col overflow-hidden bg-v2-cream p-7 text-navy-900 lg:p-10">
            <p className="text-sm font-semibold uppercase text-navy-600">{tFees("refundTitle")}</p>
            <h3 className="mt-4 font-display text-h2 font-bold uppercase">{tFees("refundHeadline")}</h3>
            <p className="mt-14 text-body-sm text-navy-700">{refunds.map(key => tFees(key)).join(" ")}</p>
            <div className="v2-refund-action pt-10">
              <Link href="/terms" className="inline-flex min-h-11 items-center gap-2 font-display text-coord uppercase text-blue-700 underline-offset-4 hover:underline">
                {tFees("termsLink")}
                <ArrowRight aria-hidden className="size-4 rtl:-scale-x-100" />
              </Link>
            </div>
            <CompositionPixels layers={refundPixels} referenceWidth={640} referenceHeight={640} className="v2-refund-pixels pointer-events-none absolute inset-0 -z-10" />
          </div>
        </div>
      </div>
    </section>
    </>
  );
}


