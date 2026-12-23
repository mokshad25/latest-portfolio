"use client";

import { useEffect, useRef } from "react";
import { useSite } from "../SiteProvider";
import s from "./trace.module.css";

const STEP = 5;
const hash = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/**
 * The pen line down the left edge. It runs straight beside text and shakes at every [data-quake="strength"]
 * inside the same parent. Scrolling draws it: two opposed transforms reveal the line, so nothing repaints.
 */
export function Rail() {
  const { motionOff } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const pen = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!, host = el.parentElement!;
    let xs: number[] = [], H = 0, raf = 0;

    const draw = () => {
      raf = 0;
      const y = motionOff ? H : Math.min(H, Math.max(0, innerHeight * 0.62 - host.getBoundingClientRect().top));
      mask.current!.style.transform = `translateY(${y - H}px)`;
      inner.current!.style.transform = `translateY(${H - y}px)`;
      pen.current!.style.transform = `translate(${xs[Math.round(y / STEP)] ?? 0}px, ${y}px)`;
      pen.current!.style.opacity = y > 0 && y < H && !motionOff ? "1" : "0";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const measure = () => {
      H = host.offsetHeight;
      const top = host.getBoundingClientRect().top;
      const reach = Math.min(46, el.offsetLeft - 3);
      const quakes = [...host.querySelectorAll<HTMLElement>("[data-quake]")].map((q) => {
        const r = q.getBoundingClientRect();
        return { y: r.top - top + Math.min(r.height / 2, 60), k: Number(q.dataset.quake) || 0.5 };
      });
      xs = Array.from({ length: Math.ceil(H / STEP) + 1 }, (_, i) => {
        const y = i * STEP;
        let a = 0;
        for (const q of quakes) {
          const d = y - q.y;
          // a sharp arrival, then a longer settling, like a real shock
          a = Math.max(a, q.k * Math.exp(-((d / (d < 0 ? 16 : 70 + 60 * q.k)) ** 2)));
        }
        return a < 0.015 ? 0 : (i % 2 ? 1 : -1) * (0.45 + 0.55 * Math.abs(hash(i))) * a * reach;
      });
      let d = "M0 0", flat = true;
      xs.forEach((x, i) => {
        if (x !== 0 || !flat || i === xs.length - 1) d += `L${flat && x !== 0 ? 0 : x.toFixed(1)} ${i * STEP}`;
        flat = x === 0;
      });
      path.current!.setAttribute("d", d);
      draw();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(host);
    measure();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("scroll", onScroll);
    };
  }, [motionOff]);

  return (
    <div ref={root} aria-hidden className={s.rail}>
      <div className={s.railClip}>
        <div ref={mask} className={s.railMask}>
          <div ref={inner} className={s.railInner}>
            <svg className={s.railSvg}>
              <path ref={path} fill="none" stroke="var(--pen)" strokeWidth="1.75" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
      <span ref={pen} className={s.pen} />
    </div>
  );
}
