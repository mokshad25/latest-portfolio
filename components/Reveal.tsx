"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "./SiteProvider";

gsap.registerPlugin(ScrollTrigger);

/** Fades + lifts direct children in as they enter (expo.out). Plain, visible content without JS or with motion off. */
export function Reveal({ children, className = "", as: Tag = "div", stagger = 0.08 }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol"; stagger?: number }) {
  const ref = useRef<HTMLElement>(null);
  const { motionOff } = useSite();
  useEffect(() => {
    const el = ref.current;
    if (!el || motionOff) return;
    const items = Array.from(el.children) as HTMLElement[];
    const ctx = gsap.context(() => {
      gsap.from(items, {
        opacity: 0,
        y: 28,
        duration: 0.8,
        ease: "expo.out",
        stagger,
        scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" },
      });
    }, el);
    return () => ctx.revert();
  }, [motionOff, stagger]);
  return (
    // @ts-expect-error polymorphic ref
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
