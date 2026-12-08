"use client";

import { useEffect, useState } from "react";

type TierLink = { id: string; name: string; count: string; color: string };

export function WinnerTierNav({ label, links }: { label: string; links: TierLink[] }) {
  const [active, setActive] = useState(links[0]?.id);
  useEffect(() => {
    const syncHash = () => {
      const id = location.hash.slice(1);
      if (links.some(link => link.id === id)) setActive(id);
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    let observer: IntersectionObserver;
    const observe = () => {
      observer?.disconnect();
      const top = Math.round(window.innerHeight * .2);
      const bottom = Math.max(0, window.innerHeight - top - 80);
      observer = new IntersectionObserver(entries => {
        const visible = entries.find(entry => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
        else {
          const first = links[0] && document.getElementById(links[0].id);
          if (first && first.getBoundingClientRect().top > top) setActive(links[0].id);
        }
      }, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
      links.forEach(link => {
        const element = document.getElementById(link.id);
        if (element) observer.observe(element);
      });
    };
    observe();
    const resetAbove = () => {
      const first = links[0] && document.getElementById(links[0].id);
      if (first && first.getBoundingClientRect().top > window.innerHeight) setActive(links[0].id);
    };
    window.addEventListener("scroll", resetAbove, { passive: true });
    window.addEventListener("resize", observe, { passive: true });
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("resize", observe);
      window.removeEventListener("scroll", resetAbove);
      observer.disconnect();
    };
  }, [links]);
  return <nav aria-label={label} className="v2-winner-tier-nav">
    {links.map(link => <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? "location" : undefined}
      onClick={()=>setActive(link.id)} className="v2-winner-tier-tab" style={{"--tier-tint":link.color} as React.CSSProperties}>
      <span aria-hidden className="v2-tier-pixel" />
      <span>{link.name}</span>
      <small>{link.count}</small>
    </a>)}
  </nav>;
}
