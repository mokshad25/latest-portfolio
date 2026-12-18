"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "./SiteProvider";

gsap.registerPlugin(ScrollTrigger);

/** Vertical timeline line made of dots, drawn as you scroll (scrubbed, reverses on scroll up). */
export function DotLine() {
  const ref = useRef<HTMLDivElement>(null);
  const { motionOff } = useSite();
  useEffect(() => {
    const el = ref.current;
    if (!el || motionOff) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.firstElementChild,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top 70%", end: "bottom 60%", scrub: true } }
      );
    }, el);
    return () => ctx.revert();
  }, [motionOff]);
  return (
    <div ref={ref} aria-hidden className="absolute bottom-0 left-[15px] top-2 w-[3px] md:left-[calc(25%+15px)]">
      <div
        className="h-full w-full origin-top"
        style={{ backgroundImage: "radial-gradient(circle, var(--text-muted) 1.2px, transparent 1.4px)", backgroundSize: "3px 9px" }}
      />
    </div>
  );
}
