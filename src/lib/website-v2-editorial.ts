import type { PixelLayer } from "@/lib/website-v2-pixels";

// Geometry shared by the Home and News V2 mosaics.
export const bentoFeature: readonly PixelLayer[] = [
  [0, 428, 380, 76, "#fbeecc"],
  [0, 352, 456, 76, "#fbeecc"],
  [0, 276, 380, 76, "#fbeecc"],
  [0, 200, 304, 76, "#fbeecc"],
  [532, 428, 76, 76, "#fbeecc"],
  [608, 428, 76, 76, "#fbeecc"],
  [456, 352, 76, 76, "#cfbda3"],
  [532, 352, 76, 76, "#fbeecc"],
  [456, 276, 76, 76, "#fbeecc"],
  [304, 200, 76, 76, "#fbeecc"],
  [380, 428, 76, 76, "rgba(251,238,204,0.8)"],
  [0, 124, 76, 76, "#fbeecc"],
  [76, 124, 76, 76, "#fbeecc"],
  [228, 124, 76, 76, "#fbeecc"],
  [152, 124, 76, 76, "#fbeecc", 1, true],
];
export const bentoTall: readonly PixelLayer[] = [
  [0, 0, 32, 32, "#2123bc"],
  [32, 0, 32, 32, "#2123bc"],
  [0, 32, 32, 32, "#2123bc"],
  [64, 0, 32, 32, "#2123bc"],
  [0, 64, 32, 32, "#2123bc"],
  [32, 32, 32, 32, "#2123bc"],
];
export const bentoSmall: readonly PixelLayer[] = [
  [0, 186, 310, 62, "#f3f3f9"],
  [0, 124, 248, 62, "#f3f3f9"],
  [0, 62, 310, 62, "#f3f3f9"],
  [0, 0, 248, 62, "#f3f3f9"],
  [310, 186, 62, 62, "#f3f3f9", 0.6],
  [372, 186, 62, 62, "#f3f3f9", 0.3],
  [248, 124, 62, 62, "#f3f3f9", 0.5],
  [310, 124, 62, 62, "#f3f3f9", 0.8],
  [372, 124, 62, 62, "#f3f3f9", 0.2],
  [310, 62, 62, 62, "#f3f3f9", 0.4],
  [248, 0, 62, 62, "#f3f3f9", 0.7],
  [310, 0, 62, 62, "#f3f3f9", 1, true],
];

export function editorialSteps(color: string): readonly PixelLayer[] {
  return [
    [0, 320, 192, 64, color], [0, 256, 64, 64, color, 0.7], [192, 320, 64, 64, color],
    [64, 256, 64, 64, color], [256, 320, 64, 64, color, 0.67],
    [0, 192, 64, 64, color, 0.5], [128, 256, 64, 64, color, 0.72],
  ];
}

export const archiveArtwork: Record<string, { image: string; tint: string }> = {
  "interview-juror-arabic": { image: "news-card-1", tint: "#2123bc" },
  "resubmitting-work": { image: "news-card-2", tint: "#ccff00" },
  "what-a-withheld-place-means": { image: "news-card-3", tint: "#2123bc" },
  "winners-exhibition-2026": { image: "news-card-4", tint: "#950099" },
  "interview-mizan-rebrand": { image: "news-card-5", tint: "#5a0038" },
  "jury-announcement-live": { image: "news-card-6", tint: "#950099" },
  "portfolio-clinic-august": { image: "news-card-7", tint: "#950099" },
  "interview-juror-craft": { image: "news-card-8", tint: "#2123bc" },
  "in-conversation-karim-daoud": { image: "news-card-9", tint: "#2123bc" },
};
