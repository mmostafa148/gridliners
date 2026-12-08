import type { Juror } from "@/lib/api/types";
import type { PixelLayer } from "@/lib/website-v2-pixels";

// The prototype's third portrait names a different juror; leave the record's
// own portrait in place where the published person does not match the artwork.
const portraits: Record<string, { name: string; asset: string; tone: string }> = {
  "j-001": { name: "Karim Daoud", asset: "juror-1", tone: "#2123bc" },
  "j-002": { name: "Faisal Al Nuaimi", asset: "juror-2", tone: "#ccff00" },
  "j-004": { name: "Tarek Mansour", asset: "juror-4", tone: "#5a0038" },
  "j-005": { name: "Idris Lahlou", asset: "juror-5", tone: "#950099" },
  "j-006": { name: "Maryam Al Suwaidi", asset: "juror-6", tone: "#ff6a00" },
};

export function jurorPortrait(juror: Juror) {
  const art = portraits[juror.id];
  return art?.name === juror.name.en ? `/media/v2/${art.asset}.webp` : juror.photoUrl;
}

export function jurorPixels(juror: Juror): PixelLayer[] {
  const color = portraits[juror.id]?.tone ?? "#ffd600";
  return [
    [0, 336, 96, 48, color], [96, 336, 48, 48, color, .6], [0, 288, 48, 48, color, .6],
    [144, 336, 48, 48, color, .2], [48, 288, 48, 48, color, .2], [0, 240, 48, 48, color, .12],
  ];
}

// Website V2, "Hover state (card 1)" — coordinates in the 392 × 490 portrait.
const teal = "var(--color-campaign-teal)";
export const juryProfilePixels: readonly PixelLayer[] = [
  [0, 418, 219, 72, teal],
  [219, 454, 36, 36, teal, 0.6],
  [0, 382, 36, 36, teal, 0.4],
  [36, 382, 36, 36, teal, 0.3],
  [356, 454, 36, 36, teal, 0.3],
  [320, 382, 36, 36, teal, 0.7],
  [356, 346, 36, 36, teal, 0.4],
  [36, 346, 36, 36, teal, 0.7],
  [0, 274, 36, 36, teal, 0.5],
];
