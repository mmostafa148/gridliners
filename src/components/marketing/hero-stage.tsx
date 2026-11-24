"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const RAIL = 72; // px, must match the rail's own height
const RAIL_DOCKED = 0.95;
const ACTION_CLEARANCE = 24;

/**
 * The desktop intro plays over the real first slide. The artwork is sticky
 * for the opening beat, then scrolls naturally so the original actions reach
 * the viewport without resizing the artwork or moving its content.
 */
export function HeroStage({
  className,
  children,
  logo,
  solidLogo,
  finalHeadline,
  backdrop,
  controls,
  slideCopy,
}: {
  className?: string;
  children: React.ReactNode;
  logo: React.ReactNode;
  solidLogo: React.ReactNode;
  finalHeadline: React.ReactNode;
  backdrop: React.ReactNode;
  controls?: React.ReactNode;
  slideCopy?: React.ReactNode;
}) {
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const finalCopy = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const logoAnchor = useRef<HTMLDivElement>(null);
  const flyingLogo = useRef<HTMLDivElement>(null);
  const standIn = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const runwayEl = runway.current;
      const stageEl = stage.current;
      const copyEl = finalCopy.current;
      const veilEl = veil.current;
      const anchor = logoAnchor.current;
      const mark = flyingLogo.current;
      const solid = standIn.current;
      const rail = document.querySelector<HTMLElement>("[data-site-rail]");
      const railLogo = rail?.querySelector<HTMLElement>("[data-rail-logo]");

      if (!runwayEl || !stageEl || !copyEl || !veilEl || !anchor || !mark || !solid || !rail || !railLogo) return;

      const actions = copyEl.querySelector(".v2-home-actions");

      const barH = () =>
        document.querySelector<HTMLElement>("[data-announce-bar]")?.offsetHeight ?? 0;

      const railTop = () => window.innerHeight - RAIL - barH();
      const placeStandIn = () => gsap.set(solid, { top: barH() });
      placeStandIn();

      const landing = () => {
        const from = anchor.getBoundingClientRect();
        const to = railLogo.getBoundingClientRect();
        return {
          scale: to.height / from.height,
          x: to.left + to.width / 2 - (from.left + from.width / 2),
          y: barH() + RAIL / 2 - (from.top + from.height / 2),
        };
      };

      const introDistance = () => {
        const pinned = Math.max(0, runwayEl.offsetHeight - stageEl.offsetHeight);
        const actionsBottom = (actions ?? copyEl).getBoundingClientRect().bottom;
        const bottomInStage = actionsBottom - stageEl.getBoundingClientRect().top;
        const reveal = Math.max(0, Math.ceil(bottomInStage + ACTION_CLEARANCE - window.innerHeight));
        // If the actions start below the fold, finish docking only once they
        // are in view. Leave the last beat for the two rail logos to swap.
        return reveal ? Math.ceil((pinned + reveal) / RAIL_DOCKED) : pinned;
      };

      const tl = gsap.timeline({
        onUpdate() {
          stageEl.toggleAttribute("data-hero-live", this.progress() >= 0.995);
        },
        scrollTrigger: {
          trigger: runwayEl,
          start: "top top",
          end: () => "+=" + introDistance(),
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefresh: placeStandIn,
        },
      });

      tl.to(
        mark,
        {
          scale: () => landing().scale,
          x: () => landing().x,
          y: () => landing().y,
          duration: 0.5,
          ease: "none",
        },
        0,
      )
        .to(veilEl, { autoAlpha: 0, duration: 0.6, ease: "none" }, 0.08)
        .to(mark, { autoAlpha: 0, duration: 0.1, ease: "none" }, 0.6)
        .to(solid, { opacity: 1, duration: 0.1, ease: "none" }, 0.6)
        .fromTo(copyEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: "none" }, 0.72)
        // Keep the rail's original handoff: fade out at the foot, change its
        // position while hidden, then come in from above the top edge.
        .to(rail, { y: 28, autoAlpha: 0, duration: 0.1, ease: "none" }, 0.7)
        .set(railLogo, { autoAlpha: 0 }, 0.8)
        .fromTo(
          rail,
          { y: () => -(railTop() + RAIL), autoAlpha: 0 },
          {
            y: () => -railTop(),
            autoAlpha: 1,
            duration: 0.15,
            ease: "none",
            immediateRender: false,
          },
          0.8,
        )
        .to(railLogo, { autoAlpha: 1, duration: 0.05, ease: "none" }, RAIL_DOCKED)
        .to(solid, { opacity: 0, duration: 0.05, ease: "none" }, RAIL_DOCKED);

      // The logo and the action group can change dimensions as fonts settle.
      // Refresh the measurements only while this desktop sequence is mounted.
      let active = true;
      void document.fonts.ready.then(() => {
        if (active) tl.scrollTrigger?.refresh();
      });

      return () => {
        active = false;
        delete stageEl.dataset.heroLive;
      };
    });

    // Restores the rail's CSS position on navigation and on mobile/reduced motion.
    return () => media.revert();
  }, []);

  return (
    <>
      <div
        ref={runway}
        data-hero-runway
        className={cn("v2-home-runway relative hidden md:block", className)}
      >
        <div
          ref={stage}
          data-hero-stage
          className="v2-home-stage sticky top-0 isolate overflow-hidden bg-navy-900 text-cream-100"
        >
          <div className="v2-home-artwork relative isolate">
            {backdrop}
            <div ref={finalCopy} className="v2-home-final-copy invisible motion-reduce:visible">
              {finalHeadline}
            </div>
            {slideCopy}
            {controls}
          </div>
          <div className="v2-home-readout">{children}</div>

          <div
            ref={veil}
            data-hero-veil
            aria-hidden
            className="pointer-events-none absolute inset-0 z-30 bg-navy-900/[0.82] motion-reduce:hidden"
          />
        </div>

        {/* Fixed so the mark can reach the rail even as the artwork scrolls. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-dvh items-center justify-center pb-[4.5rem] motion-reduce:hidden"
        >
          <div ref={logoAnchor} className="w-full">
            <div ref={flyingLogo} data-hero-lockup className="w-full">
              {logo}
            </div>
          </div>
        </div>

        <div
          ref={standIn}
          aria-hidden
          data-hero-standin
          className="page-shell pointer-events-none fixed inset-x-0 top-0 z-50 h-[4.5rem] opacity-0 motion-reduce:hidden"
        >
          <div className="flex h-full items-center">{solidLogo}</div>
        </div>
      </div>

      <div className="md:hidden">{children}</div>
    </>
  );
}
