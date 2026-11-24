import { ArrowRight } from "lucide-react";
import { V2Kicker } from "@/components/marketing/v2-kicker";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

import { CompositionPixels } from "@/components/brand/composition-pixels";
import { cardPixels } from "@/lib/website-v2-pixels";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const BLOCKS = [
  {
    key: "howToEnter",
    href: "/how-to-enter",
    photo: "/media/v2/hero-enter.webp",
    ground: "bg-blue-700 text-cream-100",
  },
  {
    key: "categories",
    href: "/categories",
    photo: "/media/v2/hero-categories.webp",
    ground: "bg-navy-900 text-cream-100",
  },
  {
    key: "winners",
    href: "/winners",
    photo: "/media/v2/hero-finalists.webp",
    // campaign-purple takes cream, not navy. Navy on it is 2.23:1; cream
    // clears 7:1. The panel's ink follows the ground it sits on, which is why
    // this block reads light where the cream one it replaced read dark.
    ground: "bg-campaign-purple text-cream-100",
  },
] as const;

export async function QuickNavigate() {
  const t = await getTranslations("home.quick");

  return (
    <section data-v2-band="home-navigation" className="bg-[#f3f3f9] text-navy-900">
      <div className="v2-shell section-y">
        <div>
          <V2Kicker name="involved" />
          <h2 className="text-h1 uppercase">{t("title")}</h2>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {BLOCKS.map((block, index) => (
            <li key={block.key}>
              <Link
                href={block.href}
                className="group flex h-full flex-col overflow-hidden"
              >
                {/* The picture, and the field that covers it. */}
                <div className="v2-pixel-canvas relative isolate aspect-[533/384] overflow-hidden">
                  <Image
                    src={block.photo}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                  />
                  <span aria-hidden className={cn("absolute start-0 top-0 z-10 grid size-12 place-items-center font-display text-lg font-bold", block.ground)}>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <CompositionPixels layers={cardPixels[`nav-${block.key}`] ?? []} referenceWidth={533.333} className="pointer-events-none absolute inset-0" />
                </div>

                {/* The panel. Solid in both states, so the type holds one
                    contrast whatever the photograph behind the field is doing. */}
                <div className={cn("flex-1 p-7 sm:p-8", block.ground)}>
                  <h3 className="font-display text-[clamp(1.375rem,1.9vw,1.875rem)] uppercase leading-[1.05]">
                    {t(`${block.key}.label`)}
                  </h3>
                  <div
                    className={cn(
                      "mt-6 flex items-end justify-between gap-6 border-t pt-5",
                    )}
                  >
                    <p className="max-w-[24ch] text-body-sm opacity-80">
                      {t(`${block.key}.body`)}
                    </p>
                    <ArrowRight
                      className="size-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5 rtl:-scale-x-100"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
