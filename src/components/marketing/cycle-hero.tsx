import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { Fragment } from "react";

import { Logo } from "@/components/brand/brand-assets";
import { CycleReadout } from "@/components/marketing/cycle-readout";
import { DesignActions } from "@/components/marketing/design-actions";
import {
  HeroSliderArt,
  HeroSliderControls,
  HeroSliderCopy,
  HeroSliderProvider,
} from "@/components/marketing/hero-slider";
import { HeroStage } from "@/components/marketing/hero-stage";
import { MobileHero } from "@/components/marketing/mobile-hero";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Cycle } from "@/lib/api/types";
import { phasePresentation } from "@/lib/cycle-phase";
import { heroSlides } from "@/lib/media";

const introLockup = (
  <Logo
    tone="reversed"
    height={180}
    className="mx-auto w-[min(72vw,64rem)]"
  />
);

/** The desktop intro and the mobile swipe track share the cycle and its art. */
export async function CycleHero({
  cycle,
  stats,
}: {
  cycle: Cycle;
  stats: { value: number; labelKey: string }[];
}) {
  // The readout resolves its own stat labels client-side, so the hero no longer
  // needs that namespace here.
  const locale = await getLocale();
  const [t, tCta, tCountdown, tPhase, tSlide] = await Promise.all([
    getTranslations("home.hero"),
    getTranslations("home.cta"),
    getTranslations("home.countdown"),
    getTranslations("cyclePhase"),
    getTranslations("home.slides"),
  ]);

  const presentation = phasePresentation(cycle);
  const tDesign = await getTranslations("v2");

  /* /85: at /65 this label was the hero's contrast floor on every slide, and no
     amount of field behind it could lift it. */
  const editionLabel = (
    <span className="text-nav uppercase text-cream-200/85">
      {cycle.label[locale as "en" | "ar"]}
    </span>
  );

  const phaseChip = (
    <span className="inline-flex items-center gap-2 border border-cream-200/30 px-3 py-1.5 text-nav uppercase">
      {/* The dot marks a live phase, so the chip keeps it under reduced motion
          and drops only the movement — the position `tile-breathe` takes. Pulse
          runs opacity 1 → .5 → 1, so with the animation off it rests at full
          strength, which is the stronger of its two states. */}
      <span
        className="size-1.5 animate-pulse bg-campaign-lime motion-reduce:animate-none"
        aria-hidden
      />
      {tPhase(cycle.phase)}
    </span>
  );

  // --- The phone composition ------------------------------------------------
  //
  // Three panels: the photography, and nothing before it. The mark had its own
  // opening panel here — the desktop sequence's first beat, kept as a frame you
  // swiped past — but on a phone it was a screen standing between the reader
  // and the pictures, and the mark is already in the rail docked above it.
  //
  // Which copy block belongs to which panel. The first frame carries the
  // cycle's own copy, which is what it carries on the desktop stage too; the
  // other two brought their own.
  const COPY_SLOT = { jury: 1, community: 2 } as const;

  const slideCopy = (key: "jury" | "community", href: string) => (
    <Fragment key={key}>
      <h2 className="text-display-md text-balance">{tSlide(`${key}.title`)}</h2>
      <p className="text-body-md text-cream-100/85">{tSlide(`${key}.body`)}</p>
      <Button
        asChild
        variant="award"
        size="cta"
        className="w-full justify-between bg-cream-100 text-navy-900"
      >
        <Link href={href}>{tSlide(`${key}.cta`)}</Link>
      </Button>
    </Fragment>
  );

  const mobileCopies = [
    <Fragment key="cycle">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {editionLabel}
        {phaseChip}
      </div>
      {/* Same as the desktop composition's: the words, not the heading. */}
      <p aria-hidden className="font-display text-display-md text-balance">
        {t(`${cycle.phase}.title`)}
      </p>
      <p className="text-body-md text-cream-100/85">{t(`${cycle.phase}.body`)}</p>
      {/* Full width and stacked. At auto width the two came out different
          sizes on their own rows, and `award` is navy on a navy stage, so the
          primary takes the cream fill here. */}
      <div className="flex w-full flex-col items-stretch gap-2.5">
        <Button
          asChild
          variant="award"
          size="cta"
          className="v2-primary w-full justify-between"
        >
          <Link href={presentation.primary.href}>
            {tCta(presentation.primary.labelKey)}
          </Link>
        </Button>
        {presentation.secondary ? (
          <Button
            asChild
            variant="outline"
            size="cta"
            className="w-full border-cream-100/35 bg-transparent text-cream-100"
          >
            <Link href={presentation.secondary.href}>
              {tCta(presentation.secondary.labelKey)}
            </Link>
          </Button>
        ) : null}
      </div>
    </Fragment>,
    slideCopy("jury", "/jury-panel"),
    slideCopy("community", "/how-to-enter"),
  ];

  const mobilePanels = heroSlides.map((slide, i) => ({
    art: (
      <Image
        src={slide.portrait.src}
        alt=""
        fill
        sizes="100vw"
        // Fetch the first mobile frame immediately; the others can wait.
        priority={i === 0}
        loading={i === 0 ? "eager" : "lazy"}
        className="object-cover object-[50%_12%]"
      />
    ),
    copy: slide.copy ? COPY_SLOT[slide.copy] : 0,
  }));

  return (
    // The provider wraps the stage so the art and the controls, which the
    // stage renders in two different places, still read one state.
    // Give back only the clearance the layout actually added, so the
    // full-bleed art starts at the top with or without an announcement.
    <HeroSliderProvider slides={heroSlides}>
      {/* The document's one h1, and the reason it is here rather than in either
          composition.

          The two heroes are swapped with display:none, which takes a subtree
          out of the accessibility tree as well as out of the layout. So a
          heading inside either one disappears at the other breakpoint, and the
          page loses its title for exactly the readers who depend on it. They
          cannot share a single element either: the stage is sticky and the
          phone hero is its own overflow context, and no amount of CSS moves one
          element between them (the same constraint the readout hits in
          hero-stage.tsx).

          So the heading lives out here, once, always in the tree, and each
          composition draws the same words for the eye with aria-hidden. It is
          the shape category-marquee already uses: the real semantics sr-only,
          the visual treatment beside it.

          The wrapper is positioned on purpose. sr-only is position:absolute
          with no insets, so it resolves against the nearest positioned
          ancestor — and an unwrapped one has already, in jury-highlights,
          escaped its clipping context and put 367px of horizontal scroll on the
          document. This div is zero-height and costs no layout. */}
      <div className="relative">
        <h1 className="sr-only">{t(`${cycle.phase}.title`)}</h1>
      </div>

      {/* This is the phone's version of the same opt-out: below md the layout
          clears the announcement bar *and* the rail docked under it, and the
          hero runs under both. */}
      <MobileHero
        className="-mt-[var(--chrome-h)] md:hidden"
        panels={mobilePanels}
        copies={mobileCopies}
      />

      <HeroStage
        className="-mt-[var(--announce-h)]"
        logo={introLockup}
        solidLogo={<Logo variant="horizontal" tone="reversed" height={32} />}
        finalHeadline={
          <>
            <p className="v2-home-edition">{tDesign("editionLabel", { year: cycle.year })}</p>
            <p className="v2-home-title" aria-hidden>{t(`${cycle.phase}.title`)}</p>
            <p className="v2-home-lead">{t(`${cycle.phase}.body`)}</p>
            <div className="v2-home-actions"><DesignActions cycle={cycle} /></div>
          </>
        }
        backdrop={
          <div className="absolute inset-0 overflow-hidden">
            <HeroSliderArt />
          </div>
        }
        controls={<HeroSliderControls />}
        slideCopy={<HeroSliderCopy />}
      >
        <CycleReadout
          target={presentation.countdown?.target ?? null}
          since={presentation.countdown?.since ?? null}
          label={presentation.countdown ? tCountdown(presentation.countdown.labelKey) : null}
          expiredStatus={cycle.phase === "voting" ? tCountdown("votingOpen") : undefined}
          stats={stats}
        />
      </HeroStage>
    </HeroSliderProvider>
  );
}
