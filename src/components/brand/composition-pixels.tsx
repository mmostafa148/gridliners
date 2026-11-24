import type { PixelLayer } from "@/lib/website-v2-pixels";

export function CompositionPixels({ layers, className, referenceWidth = 1920, referenceHeight }: {
  layers: readonly PixelLayer[];
  className?: string;
  referenceWidth?: number;
  referenceHeight?: number;
}) {
  return (
    <div aria-hidden className={className}>
      {layers.map(([x, y, width, height, color, opacity, blend], index) => (
        <span key={index} className="absolute" style={{
          insetInlineStart: `${(x / referenceWidth) * 100}%`,
          insetBlockStart: referenceHeight ? `${(y / referenceHeight) * 100}%` : `${(y / referenceWidth) * 100}cqw`,
          width: `${(width / referenceWidth) * 100}%`,
          height: referenceHeight ? `${(height / referenceHeight) * 100}%` : `${(height / referenceWidth) * 100}cqw`,
          backgroundColor: color,
          opacity,
          mixBlendMode: blend ? "overlay" : undefined,
        }} />
      ))}
    </div>
  );
}
