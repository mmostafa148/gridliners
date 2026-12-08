"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * A horizontal track of cards.
 *
 * Scroll-snap rather than a transform slider: the browser then owns the motion,
 * so a touch drag carries its own momentum, a trackpad swipe works, the cards
 * stay in the tab order and nothing has to be re-implemented for RTL. Paging is
 * a smooth scrollBy of exactly one card, which is why the buttons and a swipe
 * land in the same places.
 *
 * The cards are rendered on the server and handed in as children. Only the
 * track and its controls are client code, which is why this is shared rather
 * than copied: the RTL scroll arithmetic and the end-state logic are the parts
 * worth having in one place.
 *
 * `tone` is the ground the controls sit on, not the track's own.
 */
export function CardTrack({
  children,
  heading,
  prevLabel,
  nextLabel,
  action,
  tone = "light",
  showProgress = false,
}: {
  children: React.ReactNode;
  /** The section's own heading block, laid out opposite the controls. */
  heading?: React.ReactNode;
  prevLabel: string;
  nextLabel: string;
  /** The section's own link, sitting with the arrows. */
  action?: React.ReactNode;
  tone?: "light" | "dark";
  showProgress?: boolean;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [position, setPosition] = useState({ index: 1, total: 1, fraction: 0 });

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    // In RTL, scrollLeft runs from 0 down to -max, so distance from each end is
    // read off the absolute value rather than the sign.
    const travelled = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(travelled < 2);
    setAtEnd(travelled >= max - 2);
    if (showProgress) {
      const first = el.querySelector("li");
      const total = el.children.length || 1;
      const step = (first?.getBoundingClientRect().width ?? el.clientWidth) + parseFloat(getComputedStyle(el).columnGap || "0");
      const index = Math.min(total, Math.round(travelled / Math.max(1, step)) + 1);
      setPosition({ index: max > 2 && travelled >= max - 2 ? total : index, total, fraction: max > 0 ? Math.min(1, travelled / max) : 1 });
    }
  }, [showProgress]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    // Re-check on resize: how many cards fit changes, and so does whether the
    // track can move at all.
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  const page = useCallback((direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card
      ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0")
      : el.clientWidth;
    const rtl = getComputedStyle(el).direction === "rtl";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      // ScrollToOptions names its axes left/top and has no logical equivalent;
      // the direction is handled by flipping the sign.
      left: (rtl ? -1 : 1) * direction * step, // rtl-ok: DOM API, mirrored above
      behavior: reduced ? "auto" : "smooth",
    });
  }, []);

  const button = (dir: 1 | -1, label: string, disabled: boolean) => (
    <button
      type="button"
      onClick={() => page(dir)}
      aria-label={label}
      disabled={disabled}
      data-v2-pager={tone}
      data-direction={dir === -1 ? "prev" : "next"}
      className={cn(
        // size-12, matching the cta button beside it: at size-11 the squares
        // sat 4px short of it and the control line had two heights.
        "flex size-12 items-center justify-center border transition-colors",
        tone === "dark"
          ? disabled
            ? "cursor-default border-cream-100/20 text-cream-100/25"
            : "border-cream-100/40 text-cream-100 hover:bg-cream-100 hover:text-navy-900"
          : disabled
            ? "cursor-default border-navy-900/15 text-navy-900/25"
            : "border-navy-900/40 text-navy-900 hover:bg-navy-900 hover:text-cream-100",
      )}
    >
      <Image src={`/media/v2/pager-${tone}-${dir === -1 ? "prev" : "next"}.svg`} alt=""
        width={tone === "light" ? 21.3333 : 20} height={tone === "light" ? 21.3333 : 20}
        unoptimized className="rtl:-scale-x-100" />
    </button>
  );

  return (
    <div>
      {/* The heading and the controls on one line. They are the section's two
          fixed points: what this is, and everything you can do with it. */}
      <div
        data-motion-heading
        className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
      >
        {heading}
        <div className="flex shrink-0 flex-wrap items-center gap-4">
          {action}
          <div data-v2-track-pager className="flex items-center gap-2">
            {button(-1, prevLabel, atStart)}
            {button(1, nextLabel, atEnd)}
          </div>
        </div>
      </div>

      <ul
        ref={track}
        data-motion-track
        data-scroll-end={atEnd || undefined}
        className={cn(
          "mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-1",
          "motion-reduce:scroll-auto",
          // The scrollbar is replaced by the buttons and the snap points.
          "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        )}
      >
        {children}
      </ul>
      {showProgress && (
        <div className="v2-track-progress" aria-label={`${position.index} / ${position.total}`}>
          <div aria-hidden className="v2-track-progress-line"><span style={{ inlineSize: `${(0.230769 + 0.769231 * position.fraction) * 100}%` }} /></div>
          <p className="v2-track-progress-count" aria-hidden>{String(position.index).padStart(2,"0")} / {String(position.total).padStart(2,"0")}</p>
        </div>
      )}
    </div>
  );
}
