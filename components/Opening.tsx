"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { getLenis } from "@/lib/lenis";
import { useSite } from "./SiteProvider";
import s from "./opening.module.css";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The site's first line, on ink, with the tip of the pen set into it. Scrolling (0.8 of a screen) opens the
 * tip until it fills the view with the hero, which is live content underneath. Without JS, or with reduced
 * motion, the line is skipped and the hero is simply there (opening.module.css).
 */
export function Opening({ text, at, children }: { text: string; at: number; children: ReactNode }) {
  const { motionOff } = useSite();
  const host = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const cover = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const L = layer.current!, C = cover.current!;
    if (motionOff) {
      L.style.clipPath = "";
      return;
    }
    let raf = 0, gone = false;
    // the line rises into place on load: follow it until it has settled
    const settled = performance.now() + 1100;
    const wake = () => {
      if (!raf && !gone) raf = requestAnimationFrame(draw);
    };
    const draw = () => {
      raf = 0;
      if (performance.now() < settled) wake();
      const box = host.current!.getBoundingClientRect();
      // kept in the document but hidden while another page shows
      if (!box.height) return;
      if (box.bottom < 0) return setArrived(true);
      const p = clamp(-box.top / run.current!.offsetHeight);
      const k = clamp(p / 0.94);
      const f = frame.current!.getBoundingClientRect();
      const d = dot.current!.getBoundingClientRect();
      const r0 = d.width / 2, x0 = d.left - f.left + r0, y0 = d.top - f.top + r0;
      const w = innerWidth, h = innerHeight, m = smooth(k);
      const x = x0 + (w / 2 - x0) * m, y = y0 + (h / 2 - y0) * m;
      const end = Math.hypot(w / 2, Math.max(h / 2, f.height - h / 2)) + 2;
      // grows by the same share each step, so it looks even to the eye
      const r = r0 * (end / r0) ** k;
      L.style.clipPath = k >= 1 ? "none" : `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      C.style.opacity = String(1 - clamp((k - 0.04) / 0.22));
      C.style.visibility = k > 0.3 ? "hidden" : "visible";
      line.current!.style.opacity = String(1 - clamp((k - 0.25) / 0.4));
      setArrived(p > 0.9);
    };
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    document.fonts.ready.then(wake);
    draw();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [motionOff]);

  // Tabbing into the hero before it has opened: open it
  const onFocus = () => {
    if (arrived || motionOff) return;
    const y = run.current!.offsetHeight + 1;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { immediate: true });
    else scrollTo(0, y);
  };

  const words = text.split(" ");
  return (
    <section ref={host} data-opening data-arrived={arrived || motionOff} className={s.opening}>
      <div id="top" aria-hidden className={s.home} />
      <div ref={frame} className={s.frame}>
        <p ref={line} className={s.line}>
          <span>
            {words.slice(0, at).join(" ")}{" "}
            <span className={s.keep}>
              <span ref={dot} aria-hidden className={s.dot} />
              {"\u00a0"}
              {words[at]}
            </span>{" "}
            {words.slice(at + 1).join(" ")}
          </span>
        </p>
        <p aria-hidden className={s.hint}>
          Scroll
        </p>
        <div ref={layer} className={s.layer} onFocusCapture={onFocus}>
          {children}
          <span ref={cover} aria-hidden className={s.cover} />
        </div>
      </div>
      <div ref={run} aria-hidden className={s.run} />
    </section>
  );
}
