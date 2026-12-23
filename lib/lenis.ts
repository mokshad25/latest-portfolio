import type Lenis from "lenis";

let instance: Lenis | null = null;
const pauseReasons = new Set<string>();

export const setLenis = (l: Lenis | null) => {
  instance = l;
  if (l && pauseReasons.size > 0) l.stop();
};

export const getLenis = () => instance;

/** Pause Lenis scrolling for a named reason (e.g. modal, mobile menu, terminal). */
export const pauseLenis = (reason: string) => {
  pauseReasons.add(reason);
  instance?.stop();
};

/** Release a named scroll pause; resumes Lenis only when no other pauses remain. */
export const resumeLenis = (reason: string) => {
  pauseReasons.delete(reason);
  if (pauseReasons.size === 0) instance?.start();
};

function prefersInstantScroll() {
  if (typeof window === "undefined") return true;
  return (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.recruiter === "on"
  );
}

/** Smoothly scroll to a selector/element via Lenis, falling back to native. */
export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (instance) {
    instance.scrollTo(el, { offset, duration: 1.15 });
  } else {
    el.scrollIntoView({ behavior: prefersInstantScroll() ? "auto" : "smooth" });
  }
  if (el.id) history.replaceState(null, "", `#${el.id}`);
}
