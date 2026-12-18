"use client";

import { useEffect, useRef, useState } from "react";
import { NAV_SECTIONS } from "@/lib/sections";

/** Vertical progress rail on the right with section numerals. */
export function ProgressRail() {
  const [active, setActive] = useState<string>("");
  // hidden while the hero is on screen: until the first section reaches the middle of the screen
  const [onHero, setOnHero] = useState(true);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((e) => io.observe(e));
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (fill.current) fill.current.style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`;
      if (scrollY < innerHeight * 0.5) setActive("");
      const first = els[0];
      setOnHero(!!first && first.getBoundingClientRect().top > innerHeight * 0.5);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Section progress"
      data-iris-chrome
      aria-hidden={onHero || undefined}
      className={`fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block ${onHero ? "pointer-events-none invisible opacity-0" : ""}`}
    >
      <div className="relative flex flex-col items-end gap-5 pr-4">
        <div aria-hidden className="absolute bottom-0 right-0 top-0 w-px bg-[var(--line)]">
          <div ref={fill} className="h-full w-full origin-top bg-[var(--text)]" style={{ transform: "scaleY(0)" }} />
        </div>
        {NAV_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? "true" : undefined}
            className={`label rounded-[4px] px-1.5 py-0.5 transition-colors ${active === s.id ? "text-[var(--text)]" : "text-[var(--text-faint)] hover:text-[var(--text)]"}`}
          >
            <span className="sr-only">{s.label} — </span>
            {s.numeral}
          </a>
        ))}
      </div>
    </nav>
  );
}
