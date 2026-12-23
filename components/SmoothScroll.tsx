"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { getLenis, scrollToTarget, setLenis } from "@/lib/lenis";
import { useSite } from "./SiteProvider";

/**
 * Smooths the mouse wheel only: touch and keyboard scrolling stay native. In-page links glide to their
 * section. Off entirely when the visitor prefers reduced motion.
 */
export function SmoothScroll() {
  const { motionOff } = useSite();
  const pathname = usePathname();

  useEffect(() => {
    const lenis = motionOff ? null : new Lenis({ lerp: 0.14, wheelMultiplier: 1.1, autoRaf: true, stopInertiaOnNavigate: true });
    setLenis(lenis);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href*='#']");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      scrollToTarget(el);
    };
    // capture: runs before next/link, which would jump without the glide
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      lenis?.destroy();
      setLenis(null);
    };
  }, [motionOff]);

  useEffect(() => {
    const id = requestAnimationFrame(() => getLenis()?.resize());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
