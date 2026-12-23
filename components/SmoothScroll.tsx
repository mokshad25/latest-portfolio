"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis, setLenis } from "@/lib/lenis";
import { useSite } from "./SiteProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Global Lenis smooth-scroll controller synchronized with GSAP ScrollTrigger.
 * Runs a single animation loop via `gsap.ticker`, respects reduced motion / recruiter mode,
 * handles in-page anchor links without double-applying scroll-padding, and resets on route change.
 */
export function SmoothScroll() {
  const { motionOff } = useSite();
  const pathname = usePathname();

  useEffect(() => {
    if (motionOff) {
      setLenis(null);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1,
      autoRaf: false,
      autoResize: true,
      overscroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });

    setLenis(lenis);

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onLenisScroll);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Route in-page anchor clicks (#section or /#section on current path) through Lenis
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      const rawHref = a.getAttribute("href");
      if (!rawHref || !rawHref.includes("#")) return;

      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
      if (url.hash.length < 2) return;

      let targetId: string;
      try {
        targetId = decodeURIComponent(url.hash.slice(1));
      } catch {
        return;
      }
      const el = document.getElementById(targetId);
      if (!el) return;

      e.preventDefault();
      // `html` already defines `scroll-padding-top`, which Lenis honors automatically
      lenis.scrollTo(el, { offset: 0, duration: 1.15 });
      history.replaceState(null, "", `#${targetId}`);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };
  }, [motionOff]);

  // Sync Lenis dimensions and GSAP ScrollTrigger across Next.js client navigations
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) {
      lenis.reset();
      lenis.resize();
    }
    const id = requestAnimationFrame(() => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
