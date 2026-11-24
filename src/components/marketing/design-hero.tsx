import Image from "next/image";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { cn } from "@/lib/utils";
import { heroCompositions } from "@/lib/website-v2-pixels";

type HeroName = Exclude<keyof typeof heroCompositions, "home">;

export function DesignHero({ name, eyebrow, title, lead, actions }: {
  name: HeroName;
  eyebrow?: string;
  title: React.ReactNode;
  lead?: string;
  actions?: React.ReactNode;
}) {
  const { height, frame, tagTop, titleTop, leadTop, titleWidth, leadWidth, layers } =
    heroCompositions[name];
  const [x, y, width, imageHeight] = frame;
  const position = (top: number, width?: number) => ({
    "--copy-top": `${top / 19.2}cqw`,
    "--copy-width": width ? `${width / 19.2}%` : undefined,
  }) as React.CSSProperties;

  return (
    <section className={cn("design-hero bg-navy-900 text-white", actions && "design-hero-with-actions")}>
      <div className="design-hero-canvas relative isolate overflow-hidden" style={{ "--hero-height": `${height / 19.2}cqw` } as React.CSSProperties}>
        <div className="design-hero-image" style={{
          "--photo-x": `${x / 19.2}%`,
          "--photo-y": `${y / 19.2}cqw`,
          "--photo-w": `${width / 19.2}%`,
          "--photo-h": `${imageHeight / 19.2}cqw`,
        } as React.CSSProperties}>
          <Image src={`/media/v2/hero-${name}.webp`} alt="" priority fill sizes="100vw" className="object-cover" />
        </div>
        <CompositionPixels layers={layers} className="design-hero-pixels pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block" />
        <div className="design-hero-copy">
          {eyebrow && (
            <p className="design-hero-tag font-display font-bold uppercase" style={position(tagTop)}>
              {eyebrow}
            </p>
          )}
          <h1 className="design-hero-title font-bold uppercase" style={position(titleTop, titleWidth)}>{title}</h1>
          {(lead || actions) && (
            <div className="design-hero-end" style={position(leadTop, leadWidth)}>
              {lead && <p className="design-hero-lead">{lead}</p>}
              {actions && <div className="design-hero-actions">{actions}</div>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
