import type { PixelLayer } from "@/lib/website-v2-pixels";

// Ceremony stages and archive card overlays, measured in the Website V2 frames.
export const aboutCeremonyPixels: readonly PixelLayer[] = [
  [0, 256, 128, 128, "#121d69"],
  [128, 256, 128, 128, "#0c1b49"],
  [256, 256, 128, 128, "#091740"],
  [0, 384, 384, 128, "#2123bc"],
  [384, 384, 128, 128, "#181f89"],
  [512, 384, 128, 128, "#0f1c58"],
  [0, 512, 640, 128, "#2123bc"],
  [640, 512, 128, 128, "#181f89"],
  [768, 512, 128, 128, "#1a1f9a"],
  [896, 512, 128, 128, "#0d1b4f"],
  [0, 640, 640, 128, "#2123bc"],
  [640, 640, 128, 128, "#1c21a2"],
  [768, 640, 128, 128, "#121d69"],
  [1024, 640, 128, 128, "#0d1b4b"],
];

export const ceremonyPixels: readonly PixelLayer[] = [
  [0, 256, 64, 64, "#151e7a"],
  [64, 256, 64, 64, "#121d65"],
  [192, 256, 64, 64, "#111d60"],
  [256, 256, 64, 64, "#0d185e"],
  [0, 320, 320, 64, "#2123bc"],
  [320, 320, 128, 64, "#1d22a8"],
  [448, 320, 64, 64, "#151e7a"],
  [0, 384, 512, 64, "#2123bc"],
  [512, 384, 64, 64, "#1a2093"],
  [576, 384, 64, 64, "#0d195c"],
  [0, 448, 512, 64, "#2123bc"],
  [512, 448, 64, 64, "#182089"],
  [576, 448, 64, 64, "#151e7a"],
  [0, 512, 512, 64, "#2123bc"],
  [512, 512, 64, 64, "#1c219d"],
  [576, 512, 64, 64, "#1a2093"],
  [640, 512, 64, 64, "#1a1f9a"],
  [704, 512, 64, 64, "#121d65"],
  [0, 576, 448, 64, "#2123bc"],
  [448, 576, 64, 64, "#1f22b2"],
  [512, 576, 128, 64, "#1d22a8"],
  [640, 576, 64, 64, "#151e7a"],
  [768, 576, 64, 64, "#111d62"],
];

const archivePixels: readonly PixelLayer[][] = [
[
  [0, 384, 64, 64, "#fbeecc"],
  [64, 384, 64, 64, "#fbeecc"],
  [128, 384, 64, 64, "#fbeecc"],
  [192, 384, 64, 64, "#fbeecc"],
  [256, 384, 64, 64, "#fbeecc"],
  [320, 384, 64, 64, "#fbeecc"],
  [384, 384, 64, 64, "#fbeecc"],
  [0, 320, 64, 64, "#fbeecc"],
  [64, 320, 64, 64, "#fbeecc"],
  [128, 320, 64, 64, "#fbeecc"],
  [192, 320, 64, 64, "#fbeecc"],
  [256, 320, 64, 64, "#fbeecc"],
  [320, 320, 64, 64, "#fbeecc"],
  [0, 256, 64, 64, "#fbeecc"],
  [64, 256, 64, 64, "#fbeecc"],
  [128, 256, 64, 64, "#fbeecc"],
  [192, 256, 64, 64, "#fbeecc"],
  [256, 256, 64, 64, "#fbeecc"],
  [320, 256, 64, 64, "#fbeecc"],
  [448, 384, 64, 64, "#fbeecc"],
  [512, 384, 64, 64, "#fbeecc"],
  [640, 384, 64, 64, "#fbeecc"],
  [384, 320, 64, 64, "#fbeecc"],
  [448, 320, 64, 64, "#fbeecc"],
  [384, 256, 64, 64, "#fbeecc"],
  [256, 192, 64, 64, "#fbeecc"],
  [320, 192, 64, 64, "#fbeecc", 1, true],
  [0, 192, 64, 64, "#fbeecc"],
  [64, 192, 64, 64, "#fbeecc"],
  [192, 192, 64, 64, "#fbeecc"],
],
[
  [0, 384, 64, 64, "#fbeecc"],
  [64, 384, 64, 64, "#fbeecc"],
  [128, 384, 64, 64, "#fbeecc"],
  [192, 384, 64, 64, "#fbeecc"],
  [256, 384, 64, 64, "#fbeecc"],
  [320, 384, 64, 64, "#fbeecc"],
  [384, 384, 64, 64, "#fbeecc"],
  [0, 320, 64, 64, "#fbeecc"],
  [64, 320, 64, 64, "#fbeecc"],
  [128, 320, 64, 64, "#fbeecc"],
  [192, 320, 64, 64, "#fbeecc"],
  [256, 320, 64, 64, "#fbeecc"],
  [0, 256, 64, 64, "#fbeecc"],
  [64, 256, 64, 64, "#fbeecc"],
  [128, 256, 64, 64, "#fbeecc"],
  [192, 256, 64, 64, "#fbeecc"],
  [256, 256, 64, 64, "#fbeecc"],
  [448, 384, 64, 64, "#fbeecc"],
  [512, 384, 64, 64, "#fbeecc"],
  [640, 384, 64, 64, "#fbeecc"],
  [320, 320, 64, 64, "#fbeecc"],
  [384, 320, 64, 64, "#2123bc"],
  [448, 320, 64, 64, "#fbeecc"],
  [448, 256, 64, 64, "#fbeecc"],
  [256, 192, 64, 64, "#fbeecc"],
  [320, 192, 64, 64, "#fbeecc", 1, true],
  [0, 192, 64, 64, "#fbeecc"],
  [64, 192, 64, 64, "#fbeecc"],
  [192, 128, 64, 64, "#fbeecc"],
],
[
  [0, 384, 64, 64, "#fbeecc"],
  [64, 384, 64, 64, "#fbeecc"],
  [128, 384, 64, 64, "#fbeecc"],
  [192, 384, 64, 64, "#fbeecc"],
  [256, 384, 64, 64, "#fbeecc"],
  [320, 384, 64, 64, "#fbeecc"],
  [384, 384, 64, 64, "#fbeecc"],
  [0, 320, 64, 64, "#fbeecc"],
  [64, 320, 64, 64, "#fbeecc"],
  [128, 320, 64, 64, "#fbeecc"],
  [192, 320, 64, 64, "#fbeecc"],
  [256, 320, 64, 64, "#fbeecc"],
  [0, 256, 64, 64, "#fbeecc"],
  [64, 256, 64, 64, "#fbeecc"],
  [128, 256, 64, 64, "#fbeecc"],
  [192, 256, 64, 64, "#fbeecc"],
  [256, 256, 64, 64, "#fbeecc"],
  [320, 256, 64, 64, "#fbeecc"],
  [448, 384, 64, 64, "#fbeecc"],
  [512, 384, 64, 64, "#fbeecc"],
  [640, 384, 64, 64, "#fbeecc"],
  [320, 320, 64, 64, "#2123bc"],
  [384, 320, 64, 64, "#2123bc"],
  [448, 320, 64, 64, "#fbeecc"],
  [448, 256, 64, 64, "#fbeecc"],
  [256, 192, 64, 64, "#fbeecc"],
  [320, 192, 64, 64, "#fbeecc", 1, true],
  [0, 192, 64, 64, "#fbeecc"],
  [64, 192, 64, 64, "#fbeecc"],
  [192, 128, 64, 64, "#fbeecc"],
]
];

/** The archive plates are 533px wide; preserve the square cells and the
 * photograph visible through the outer edge instead of stretching a plate. */
export function editionPixels(index: number, tall: boolean): PixelLayer[] {
  const cream = "#fbeecc";
  const bottom = tall ? 544 : 448;
  const n = index % archivePixels.length;
  const edge = n === 1 ? 320 : 384;
  const top = bottom - (tall ? 256 : 192);
  const out: PixelLayer[] = [
    [0, top + (tall ? 64 : 0), edge, bottom - top - (tall ? 64 : 0), cream],
    [edge, bottom - 64, 64, 64, cream, .75],
    [edge + 64, bottom - 64, 64, 64, cream, .45],
    [edge, bottom - 128, 64, 64, cream, .35],
    [0, top - 64, 64, 64, cream, .22],
  ];
  if (tall) {
    // The taller About cards have a translucent upper row.
    out.push([0, top, 128, 64, cream], [128, top, 128, 64, cream, .5], [256, top, edge - 256, 64, cream]);
  }
  if (n === 0) {
    out.push([192, top - 64, 64, 64, cream, .35], [256, top - 64, 64, 64, cream, .45]);
  } else if (n === 1) {
    out.push([320, bottom - 128, 64, 128, cream, .5], [384, bottom - 64, 128, 64, cream, .45]);
  } else {
    out.push([128, top - 128, 64, 64, cream, .16], [256, top - 64, 64, 64, cream, .45], [384, bottom - 128, 64, 128, cream]);
  }
  return out;
}
