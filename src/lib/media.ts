/**
 * Event photography.
 *
 * Real photographs from a Gridliners event: the stage carries the logo and the
 * poster wall carries the actual "Meet the Jury" artwork. Sources are the
 * print-resolution PNGs the client supplied in the reference archive; the
 * derivatives below are web-sized and are the only versions that ship.
 *
 * Aspect ratios are recorded so sections can reserve space and avoid layout
 * shift without hardcoding numbers at each call site.
 */

export interface MediaAsset {
  src: string;
  /** width / height of the source frame. */
  ratio: number;
}

const asset = (name: string, ratio: number, ext = "jpg"): MediaAsset => ({
  src: `/media/${name}.${ext}`,
  ratio,
});

/** One photographic frame of the hero. */
export interface HeroSlide {
  wide: MediaAsset;
  /** Re-staged for a tall box, not a crop. */
  portrait: MediaAsset;
  /** Object position for the wide art, so the subject stays in shot. */
  focus: string;
  copy: null | "jury" | "community";
}

export const heroSlides: HeroSlide[] = [
  {
    wide: asset("v2/hero-home", 4096 / 3058, "webp"),
    portrait: asset("hero-01-mobile", 816 / 1456, "webp"),
    focus: "100% 0%",
    copy: null,
  },
  {
    wide: asset("hero-02", 2912 / 1632, "webp"),
    portrait: asset("hero-02-mobile", 816 / 1456, "webp"),
    focus: "50% 35%",
    copy: "jury",
  },
  {
    wide: asset("hero-03", 2912 / 1632, "webp"),
    portrait: asset("hero-03-mobile", 816 / 1456, "webp"),
    focus: "50% 100%",
    copy: "community",
  },
];

export const media = {
  /**
   * Dubai at night, and the only frame here that did not come from the client.
   *
   * Sourced 2026-08-26 from Wikimedia Commons, "Dubai skyscrapers at night
   * 2011.jpg", released **CC0 / Public Domain Dedication** - no attribution
   * required and no share-alike obligation, which is why it was chosen over
   * five better-framed candidates that were all CC BY or CC BY-SA and would
   * have put a credit line into the hero or a licence term onto the site.
   * Downscaled to 2560px and re-encoded at q74 (178KB) from the 3827px
   * original.
   *
   * **It is a placeholder and it is a city, not a ceremony.** It says where the
   * 2026 night will be held; it makes no claim about the night, which is the
   * whole reason `cityImage` is a separate field from `image`. Replace it with
   * the client's own photography when that arrives.
   */
  cityDubai: asset("city-dubai", 2560 / 1602),
  ceremonyStage: asset("ceremony-stage", 6720 / 4480),
  winnersStage: asset("winners-stage", 4197 / 1880),
  audienceHall: asset("audience-hall", 3 / 2),
  communityPanel: asset("community-panel", 3 / 2),
  awardMoment: asset("award-moment", 3 / 2),
  juryPortraitF: asset("jury-portrait-f", 3 / 2),
  postersWall: asset("posters-wall", 3660 / 2880),
  lanyard: asset("lanyard", 3 / 2),
  idCards: asset("id-cards", 3 / 2),
  notebook: asset("notebook", 8888 / 5000),
  posterGold: asset("poster-gold", 2084 / 3126),
} as const;


/**
 * Project-cover placeholders, grouped by parent category.
 *
 * **No entrant photography exists in this build.** Every `EntryMedia.coverUrl`
 * in the fixtures points into `/placeholders`, a directory that does not exist,
 * so the finalists rows had nothing to show. On client instruction (2026-08-27)
 * a pool was sourced from the web, filtered to **CC0 / Public Domain only** - no
 * attribution owed, no share-alike - and grouped to the parent category whose
 * work each frame most plausibly illustrates.
 *
 * **None of these is the work of the entrant it appears beside.** Every file's
 * source and licence is retained in the media manifest. They are replaced
 * wholesale the day real covers arrive.
 *
 * Resized to 560x350 and re-encoded at q72 - a row renders them at 112px wide,
 * so this is already generous for a 2x display.
 */
export const projectCovers: Record<string, MediaAsset[]> = {
  "visual-identity": [asset("covers/c06", 560 / 350), asset("covers/c04", 560 / 350), asset("covers/c05", 560 / 350), asset("covers/c00", 560 / 350), asset("covers/c45", 560 / 350)],
  "packaging": [asset("covers/c02", 560 / 350), asset("covers/c19", 560 / 350), asset("covers/c35", 560 / 350), asset("covers/c42", 560 / 350), asset("covers/c45", 560 / 350)],
  "type": [asset("covers/c13", 560 / 350), asset("covers/c14", 560 / 350), asset("covers/c40", 560 / 350), asset("covers/c43", 560 / 350), asset("covers/c44", 560 / 350), asset("covers/c46", 560 / 350)],
  "photography": [asset("covers/c49", 560 / 350), asset("covers/c51", 560 / 350), asset("covers/c52", 560 / 350), asset("covers/c53", 560 / 350), asset("covers/c55", 560 / 350), asset("covers/c56", 560 / 350)],
  "film": [asset("covers/c01", 560 / 350), asset("covers/c53", 560 / 350), asset("covers/c56", 560 / 350), asset("covers/c47", 560 / 350)],
  "digital": [asset("covers/c07", 560 / 350), asset("covers/c20", 560 / 350), asset("covers/c31", 560 / 350), asset("covers/c47", 560 / 350), asset("covers/c48", 560 / 350)],
  "layout": [asset("covers/c03", 560 / 350), asset("covers/c36", 560 / 350), asset("covers/c38", 560 / 350), asset("covers/c39", 560 / 350), asset("covers/c41", 560 / 350)],
};

/**
 * Category photography, keyed by parent category id.
 *
 * Art-directed frames rather than event coverage: each one shows the kind of
 * work its category is for. That is why they are not graded like the rest of
 * the photography here (see CategoryTile) and why they are all one 5:4 frame,
 * which is the tile's own aspect, so nothing is cropped away by the fit.
 */
export const categoryImage: Record<string, MediaAsset> = {
  "visual-identity": asset("cat-1-visual-identity", 1200 / 960, "webp"),
  packaging: asset("cat-2-packaging", 1200 / 960, "webp"),
  type: asset("cat-3-type", 1200 / 960, "webp"),
  photography: asset("cat-4-photography", 1200 / 960, "webp"),
  film: asset("cat-5-film", 1200 / 960, "webp"),
  digital: asset("cat-6-digital", 1200 / 960, "webp"),
  layout: asset("cat-7-layout", 1200 / 960, "webp"),
};
