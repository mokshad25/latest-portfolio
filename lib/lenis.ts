import type Lenis from "lenis";

let instance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (instance = l);
export const getLenis = () => instance;

/** Smoothly scroll to a selector/element via Lenis, falling back to native. */
export function scrollToTarget(target: string | HTMLElement, offset = -72) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (instance) instance.scrollTo(el, { offset, duration: 1.2 });
  else el.scrollIntoView({ behavior: "smooth" });
  if (el.id) history.replaceState(null, "", `#${el.id}`);
}
