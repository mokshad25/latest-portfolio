"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/lib/lenis";
import { useSite } from "@/components/SiteProvider";

export type IrisPhoto = { src: string; alt: string };

type Props = {
  /** The line of text. */
  text: string;
  /** Which word the circle sits in front of (0 is the first). Defaults to the last. */
  at?: number;
  /** The photo the circle opens onto (used when `reveal` is not given). */
  image?: IrisPhoto;
  /** Live content the circle opens onto, such as a page hero. Takes the place of `image`. */
  reveal?: ReactNode;
  /** Shown over the opened view once it fills the screen. */
  children?: ReactNode;
  /** Drawn on the ground, behind the line (such as an animated background). */
  backdrop?: ReactNode;
  /** How much page scroll the opening takes, in screen heights. */
  length?: number;
  /** The plain ground behind the text, and the text colour. */
  ground?: string;
  ink?: string;
  /** Font weight of the line. */
  weight?: number;
  /** How far past the opened view's top "home" (#top) lands, as a CSS length (a reveal that animates in on scroll). */
  homeExtra?: string;
  className?: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A line of text on a plain ground with a small circle set into it, like a word of its own. Scrolling opens
 * the circle: it grows and drifts to the middle until it fills the screen with the view inside it, the words
 * fading as they're covered.
 *
 * With `reveal`, the view is live content (the site's hero): it is laid out at its natural height, so the
 * pinned frame grows to fit it, and it only takes clicks once the circle has fully opened. Reduced motion and
 * recruiter mode skip the opening entirely (CSS, so there is no flash before hydration).
 */
export function IrisScroll({ text, at, image, reveal, children, backdrop, length = 2, ground = "var(--bg)", ink = "var(--text)", weight = 500, homeExtra = "0px", className = "" }: Props) {
  const { motionOff } = useSite();
  const host = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLElement>(null);
  const lines = useRef<(HTMLParagraphElement | null)[]>([]);
  const hint = useRef<HTMLParagraphElement>(null);
  const [arrived, setArrived] = useState(false);
  const words = text.split(" ");
  const slot = clamp(at ?? words.length - 1, 0, words.length);

  // Later scroll scenes (and Lenis' scroll limit) depend on this section's height, which depends on the view.
  useEffect(() => {
    const el = host.current!;
    let id = 0;
    const refresh = () => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => {
        // A view taller than the screen scrolls away normally: nothing may slide over its unseen lower part.
        el.toggleAttribute("data-tall", frameRef.current!.offsetHeight > window.innerHeight + 1);
        getLenis()?.resize();
        ScrollTrigger.refresh();
      });
    };
    const ro = new ResizeObserver(refresh);
    ro.observe(el);
    addEventListener("resize", refresh);
    refresh();
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      removeEventListener("resize", refresh);
    };
  }, [motionOff]);

  useEffect(() => {
    if (motionOff) {
      // CSS shows the view directly; it must take clicks.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors an outside mode switch
      setArrived(true);
      return;
    }
    const el = host.current!;
    let p = 0;
    let frame = 0;
    let landed = false;
    let then = performance.now();
    // The loop runs only while the section is on screen and the opening is still catching up with the scroll;
    // it sleeps once it has arrived and wakes on scroll or resize.
    let onScreen = false;
    let running = false;
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      frame = requestAnimationFrame(tick);
    };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    io.observe(el);

    function tick() {
      if (!onScreen) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const b = el.getBoundingClientRect();
      const w = window.innerWidth;
      const h = window.innerHeight;
      const target = clamp(-b.top / Math.max(1, run.current!.offsetHeight), 0, 1);
      // Lenis already smooths the scroll; easing again on top of it reads as lag. Ease only native scroll.
      const ease = !getLenis();
      p = !ease || Math.abs(target - p) > 0.5 || Math.abs(target - p) < 0.0001 ? target : p + (target - p) * (1 - Math.exp(-dt * 7));
      const k = clamp(p / 0.88, 0, 1);

      // Where the circle sits in the line (the text never moves, only fades, so this is stable).
      const fr = frameRef.current!.getBoundingClientRect();
      const d = dot.current!.getBoundingClientRect();
      const r0 = d.width / 2;
      const x0 = d.left - fr.left + r0;
      const y0 = d.top - fr.top + d.height / 2;
      // It drifts to the middle as it opens, and grows evenly to the eye: the same share bigger each step.
      const m = smooth(k);
      const x = x0 + (w / 2 - x0) * m;
      const y = y0 + (h / 2 - y0) * m;
      // The frame can be taller than the screen (a tall hero on a phone): the circle has to cover all of it.
      const rEnd = Math.hypot(w / 2, Math.max(h / 2, fr.height - h / 2)) + 2;
      const r = r0 * (rEnd / r0) ** (k * 0.75 + k * k * 0.25);
      const v = view.current!;
      if (k >= 1) {
        // Fully open: nothing clipped or scaled, so the view behaves like ordinary page content.
        layer.current!.style.clipPath = "none";
        v.style.transform = "none";
      } else {
        layer.current!.style.clipPath = `circle(${r.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
        // A counter-zoom: the view eases back as the circle opens, about the circle's own centre, so it reads as
        // a window opening onto it rather than it being blown up.
        v.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        v.style.transform = `scale(${(1.28 - 0.28 * (k * 0.6 + m * 0.4)).toFixed(4)})`;
      }
      // The dot is solid before scrolling (the view behind it may match the ground), then clears to show it.
      fill.current!.style.opacity = (1 - clamp(k / 0.15, 0, 1)).toFixed(3);
      // The words fade as they're covered: the copy inside the circle first, then the rest.
      lines.current[0]!.style.opacity = (1 - clamp((k - 0.3) / 0.4, 0, 1)).toFixed(3);
      lines.current[1]!.style.opacity = (1 - clamp((k - 0.2) / 0.35, 0, 1)).toFixed(3);
      hint.current!.style.opacity = (0.75 * (1 - clamp(p / 0.05, 0, 1))).toFixed(3);

      if (!landed && p > 0.93) {
        landed = true;
        setArrived(true);
      } else if (landed && p < 0.88) {
        landed = false;
        setArrived(false);
      }
      // Arrived: the frame just drawn is final until the scroll moves again.
      if (p === target) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    setArrived(false);
    wake();
    return () => {
      cancelAnimationFrame(frame);
      running = false;
      io.disconnect();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [text, slot, motionOff]);

  const dotEl = (copy: number) => (
    <span ref={copy === 0 ? dot : undefined} aria-hidden="true" className="iris-dot relative inline-block size-[0.68em] rounded-full align-[-0.02em]">
      {copy === 1 && <span ref={fill} className="absolute inset-0 rounded-full" style={{ background: ink }} />}
    </span>
  );

  // The line, drawn twice in the same place: on the ground, and again inside the circle.
  const line = (copy: number) => (
    <p
      ref={(el) => {
        lines.current[copy] = el;
      }}
      aria-hidden={copy === 1}
      className="iris-line pointer-events-none absolute inset-x-0 top-0 flex h-svh items-center justify-center px-[6vw] text-center font-[family-name:var(--font-body)]"
      style={{ color: ink }}
    >
      <span className="max-w-[15ch] text-[clamp(2.6rem,7vw,7rem)] leading-[0.98] tracking-[-0.05em] text-balance" style={{ fontWeight: weight }}>
        {words.map((word, i) => (
          <span key={i}>
            {i === slot && (
              <>
                {/* non-breaking: the circle never wraps away from its word */}
                {dotEl(copy)}
                {"\u00a0"}
              </>
            )}
            <span className="inline-block py-[0.08em] [clip-path:inset(0_-0.5em)]">
              <span className="iris-rise inline-block" style={{ animationDelay: `${0.15 + i * 0.06}s` }}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
        {slot >= words.length && (
          <>
            {"\u00a0"}
            {dotEl(copy)}
          </>
        )}
      </span>
    </p>
  );

  return (
    <section
      ref={host}
      data-iris
      data-arrived={arrived}
      className={`iris relative ${className}`}
      style={{ background: ground, "--iris-len": length, "--iris-home-extra": homeExtra } as CSSProperties}
    >
      {/* Where "home" lands: the fully opened view, not the line */}
      <div id="top" aria-hidden className="iris-home pointer-events-none absolute inset-x-0 h-px" />
      <div ref={frameRef} className="iris-frame sticky top-0 min-h-svh overflow-clip">
        {backdrop && <div aria-hidden className="iris-backdrop pointer-events-none absolute inset-x-0 top-0 h-svh">{backdrop}</div>}
        {line(0)}
        <div ref={layer} className="iris-layer iris-open relative min-h-svh" style={{ clipPath: "circle(0px at 50% 50%)" }}>
          {reveal ? (
            <div ref={view as RefObject<HTMLDivElement>} className="iris-view min-h-svh">
              {reveal}
            </div>
          ) : image ? (
            // eslint-disable-next-line @next/next/no-img-element -- sized and moved by hand
            <img ref={view as RefObject<HTMLImageElement>} src={image.src} alt={image.alt} className="iris-view absolute inset-0 size-full object-cover will-change-transform" />
          ) : (
            <div ref={view as RefObject<HTMLDivElement>} className="iris-view absolute inset-0" />
          )}
          {line(1)}
        </div>
        <div className="iris-hint pointer-events-none absolute inset-x-0 top-0 h-svh">
          <p ref={hint} aria-hidden="true" className="absolute bottom-[5vh] left-1/2 -translate-x-1/2 font-[family-name:var(--font-body)] text-[14px] font-medium" style={{ color: ink, opacity: 0.75 }}>
            Scroll
          </p>
        </div>
        {children && (
          <div className="iris-outro pointer-events-none absolute inset-x-0 top-0 z-10 h-svh [&_a,&_button]:pointer-events-auto">{children}</div>
        )}
      </div>
      {/* Scroll the opening takes, then (wide screens) a screen more for the next section to slide over it */}
      <div ref={run} aria-hidden className="iris-run" />
      <div aria-hidden className="iris-hold" />
      <style>{`
        .iris-run { height: calc(var(--iris-len) * 100svh); }
        .iris-home { top: calc(var(--iris-len) * 100svh + var(--nav-h) + var(--space-lg) + var(--iris-home-extra, 0px)); }
        @media (min-width: 1024px) { .iris:not([data-tall]) .iris-hold { height: 100svh; } }
        .iris-layer { pointer-events: none; }
        .iris[data-arrived="true"] .iris-layer { pointer-events: auto; }
        .iris-rise { animation: iris-up 1.1s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .iris-open { animation: iris-pop 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.55s backwards; }
        @keyframes iris-up { from { transform: translateY(110%); } }
        @keyframes iris-pop { from { opacity: 0; } }
        .iris-outro { opacity: 0; transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
        .iris[data-arrived="true"] .iris-outro { opacity: 1; }
        .iris-outro :is(h1, h2, h3, p, a, button) { transform: translateY(32px); opacity: 0; transition: transform 1.1s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1); }
        .iris[data-arrived="true"] .iris-outro :is(h1, h2, h3, p, a, button) { transform: none; opacity: 1; }
        .iris[data-arrived="true"] .iris-outro :is(p) { transition-delay: 0.2s; }
        .iris[data-arrived="true"] .iris-outro :is(a, button) { transition-delay: 0.32s; }
        /* No opening: the view is simply there. */
        html[data-recruiter="on"] .iris :is(.iris-line, .iris-hint, .iris-run, .iris-hold) { display: none; }
        html[data-recruiter="on"] .iris .iris-frame { position: relative; }
        html[data-recruiter="on"] .iris .iris-home { top: 0; }
        html[data-recruiter="on"] .iris .iris-layer { clip-path: none !important; pointer-events: auto; animation: none; }
        html[data-recruiter="on"] .iris .iris-view { transform: none !important; }
        @media (prefers-reduced-motion: reduce) {
          .iris :is(.iris-line, .iris-hint, .iris-run, .iris-hold) { display: none; }
          .iris .iris-frame { position: relative; }
          .iris .iris-home { top: 0; }
          .iris .iris-layer { clip-path: none !important; pointer-events: auto; }
          .iris .iris-view { transform: none !important; }
          .iris-rise, .iris-open { animation: none; }
          .iris-outro, .iris-outro * { transition: none !important; }
        }
      `}</style>
    </section>
  );
}

export default IrisScroll;
