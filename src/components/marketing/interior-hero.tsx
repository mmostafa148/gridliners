import { ArrowLeft } from "lucide-react";
import Image from "next/image";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { Link } from "@/i18n/navigation";
import type { PixelLayer } from "@/lib/website-v2-pixels";

const blue = "var(--color-blue-700)";
const pixelEdge: readonly PixelLayer[] = [
  [0, 0, 128, 128, blue, 0.46],
  [0, 128, 128, 128, blue],
  [128, 128, 128, 128, blue, 0.64],
  [0, 256, 128, 128, blue],
  [128, 256, 128, 128, blue],
  [256, 256, 128, 128, blue, 0.42],
  [384, 128, 128, 128, blue, 0.23],
];

/**
 * The flowing counterpart to DesignHero's fixed Figma compositions.
 * The artwork bleeds across the frame at desktop sizes, while long titles
 * and metadata can grow the blue plate without colliding with other content.
 */
export function InteriorHero({
  title, eyebrow, lead, children, back, image, artwork,
  layout = "feature", portrait = false, project = false,
}: {
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  lead?: string;
  children?: React.ReactNode;
  back?: { href: string; label: string };
  image?: { src: string; position?: string };
  artwork?: React.ReactNode;
  layout?: "feature" | "utility" | "detail" | "legal";
  portrait?: boolean;
  project?: boolean;
}) {
  const hasArt = Boolean(image || artwork);
  const longTitle = layout === "detail" && typeof title === "string" && title.length > 58;

  return (
    <header
      className="design-hero interior-hero"
      data-hero-layout={layout}
      data-hero-art={hasArt ? "" : undefined}
      data-hero-portrait={portrait ? "" : undefined}
      data-hero-long-title={longTitle ? "" : undefined}
      data-project-cover={project ? "" : undefined}
    >
      {hasArt && (
        <div aria-hidden className="interior-hero-art">
          {image ? (
            <Image
              src={image.src}
              alt=""
              fill
              priority
              sizes={portrait ? "(min-width: 1024px) 58vw, 100vw" : "100vw"}
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
          ) : artwork}
        </div>
      )}
      {back && (
        <div className="interior-hero-route">
          <Link href={back.href} className="interior-hero-back">
            <ArrowLeft aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
            {back.label}
          </Link>
        </div>
      )}
      <span aria-hidden className="interior-hero-fleck" />
      <div className="interior-hero-copy">
        <div className="interior-hero-pixel-edge">
          <CompositionPixels layers={pixelEdge} referenceWidth={512} className="absolute inset-0" />
        </div>
        {eyebrow && <div className="interior-hero-tag">{eyebrow}</div>}
        <h1 className="interior-hero-title">{title}</h1>
        {lead && <p className="interior-hero-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
