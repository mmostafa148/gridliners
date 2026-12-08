"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { Link } from "@/i18n/navigation";
import { categoryArtwork } from "@/lib/website-v2-categories";

type Category = { id: string; title: string; description: string };

export function HomeCategoryTabs({ categories, linkLabel }: { categories: Category[]; linkLabel: string }) {
  const [selected, setSelected] = useState(categories[0]?.id);
  return (
    <ul className="v2-category-track mt-10 flex flex-col lg:flex-row">
      {categories.map(({ id, title, description }, index) => {
        const art = categoryArtwork[id];
        const active = selected === id;
        return (
          <li key={id} className="v2-category-item relative min-w-0 overflow-hidden" data-active={active} onPointerEnter={(event)=>{
            if(event.pointerType==="mouse" && window.matchMedia("(min-width: 1024px) and (hover: hover)").matches) setSelected(id);
          }} style={{
            "--category-tint": art?.color ?? "var(--color-navy-900)",
            "--category-ink": art?.ink ?? "white",
          } as React.CSSProperties}>
            {!active && art && (
              <div aria-hidden className="v2-category-preview absolute inset-0 hidden lg:block">
                <Image src={`/media/v2/${id === "visual-identity" ? "home-category-identity" : art.image}.webp`} alt="" fill sizes="(min-width: 1024px) 10vw, 1px" className="object-cover" style={{ objectPosition: id === "packaging" || id === "photography" ? "23% center" : "center" }} />
                <div className="absolute inset-0 bg-[var(--category-tint)] opacity-[.88]" />
              </div>
            )}
            <button
              type="button"
              aria-label={title}
              aria-expanded={active}
              aria-controls={`home-category-${id}`}
              onClick={() => setSelected(id)}
              className="v2-category-toggle focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-current"
            >
              <span aria-hidden className="v2-category-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="v2-category-label">{title}</span>
            </button>
            <div id={`home-category-${id}`} hidden={!active} className="v2-category-detail relative isolate min-h-72 flex-1 overflow-hidden">
              {art && <Image src={`/media/v2/${id === "visual-identity" ? "home-category-identity" : art.image}.webp`} alt="" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/95 to-transparent" />
              <div aria-hidden className="v2-category-pixels absolute inset-0" />
              <div className="v2-category-caption relative z-10 flex h-full min-h-72 flex-col items-start justify-end gap-3 p-6 text-white sm:p-8">
                <h3 className="max-w-[10ch] text-h2 uppercase">{title}</h3>
                <p className="max-w-[30ch] text-body-sm text-white/90">{description}</p>
                <Link
                  href={{ pathname: "/categories", hash: id }}
                  aria-label={`${linkLabel}: ${title}`}
                  className="mt-1 grid size-11 place-items-center bg-blue-700 text-white hover:bg-navy-900 focus-visible:outline-2"
                >
                  <ArrowUpRight aria-hidden className="size-4 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
