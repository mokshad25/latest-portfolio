import type Lenis from "lenis";

let instance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

/** Longer jumps take longer, but never more than 0.9 s. */
const durationFor = (distance: number) => Math.min(0.9, 0.35 + Math.abs(distance) / 9000);

/** Scroll to an element (honours scroll-padding-top), keep the address in step and move keyboard focus there. */
export function scrollToTarget(el: HTMLElement) {
  // a link inside the open menu: close it first, or the page is still locked and the jump is ignored
  document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
  instance?.start();
  const distance = el.getBoundingClientRect().top;
  if (instance) instance.scrollTo(el, { duration: durationFor(distance) });
  else el.scrollIntoView();
  if (el.id) history.replaceState(history.state, "", `#${el.id}`);
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function scrollToTop() {
  if (instance) instance.scrollTo(0, { duration: durationFor(scrollY) });
  else scrollTo(0, 0);
}
