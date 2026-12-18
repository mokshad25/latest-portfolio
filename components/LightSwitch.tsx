"use client";

import { useEffect, useRef } from "react";
import { useSite } from "./SiteProvider";
import { getLenis } from "@/lib/lenis";

const REST = 64; // cord length at rest (px)
const THRESHOLD = 60; // pull past this and release → toggle

/**
 * Pull-cord light switch (top-right). Drag the bead down past ~60px and release, or click/tap,
 * to toggle dark ↔ light. Spring physics; sways with cursor movement and scroll.
 */
export function LightSwitch() {
  const { theme, setTheme, motionOff } = useSite();
  const svgLine = useRef<SVGLineElement>(null);
  const bead = useRef<HTMLButtonElement>(null);
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, dragging: false, startY: 0, startX: 0, moved: false, dragEnd: 0 });
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const toggle = () => {
    const r = bead.current?.getBoundingClientRect();
    setTheme(themeRef.current === "dark" ? "light" : "dark", r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  });

  useEffect(() => {
    const st = s.current;
    let raf = 0;
    let lastPX = -1;
    const render = () => {
      const len = REST + st.y;
      svgLine.current?.setAttribute("x2", String(24 + st.x));
      svgLine.current?.setAttribute("y2", String(len));
      if (bead.current) bead.current.style.transform = `translate3d(${st.x}px, ${len}px, 0)`;
    };
    const loop = () => {
      if (!st.dragging) {
        // damped spring back to rest
        st.vx += -st.x * 0.12;
        st.vy += -st.y * 0.16;
        st.vx *= 0.86;
        st.vy *= 0.78;
        st.x += st.vx;
        st.y += st.vy;
      }
      render();
      const still = Math.abs(st.x) + Math.abs(st.y) + Math.abs(st.vx) + Math.abs(st.vy) < 0.05;
      raf = still && !st.dragging ? 0 : requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    render();

    if (motionOff) return;

    const onMove = (e: PointerEvent) => {
      if (lastPX >= 0 && !st.dragging) {
        st.vx += Math.max(-1.2, Math.min(1.2, (e.clientX - lastPX) * 0.04));
        kick();
      }
      lastPX = e.clientX;
    };
    const onScroll = () => {
      const v = getLenis()?.velocity ?? 0;
      st.vx += Math.max(-1.5, Math.min(1.5, v * 0.08));
      kick();
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });

    const el = bead.current!;
    const down = (e: PointerEvent) => {
      st.dragging = true;
      st.moved = false;
      st.startY = e.clientY - st.y;
      st.startX = e.clientX - st.x;
      el.setPointerCapture(e.pointerId);
      kick();
    };
    const move = (e: PointerEvent) => {
      if (!st.dragging) return;
      const pull = Math.max(0, e.clientY - st.startY);
      st.y = 140 * (1 - Math.exp(-pull / 140)); // stretches with resistance
      st.x = Math.max(-30, Math.min(30, (e.clientX - st.startX) * 0.4));
      if (Math.abs(pull) > 4) st.moved = true;
    };
    const up = () => {
      if (!st.dragging) return;
      st.dragging = false;
      if (st.moved) {
        st.dragEnd = performance.now();
        if (st.y > THRESHOLD * 0.8) toggleRef.current();
        st.vy = -6; // snap back with a bounce
      }
      kick();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [motionOff]);

  const dark = theme === "dark";
  return (
    <div className="pointer-events-none absolute right-3 top-0 h-[220px] w-12 sm:right-5" data-raster-fixed>
      <svg className="absolute left-0 top-0 h-full w-12 overflow-visible" aria-hidden>
        <line ref={svgLine} x1="24" y1="0" x2="24" y2={REST} stroke="var(--text-muted)" strokeWidth="1.25" />
      </svg>
      <button
        ref={bead}
        type="button"
        aria-pressed={!dark}
        aria-label={dark ? "Turn lights on" : "Turn lights off"}
        title={dark ? "Pull for lights" : "Pull for darkness"}
        data-cursor="link"
        onClick={() => {
          // a drag already toggled (or deliberately didn't): ignore the click that follows it
          if (performance.now() - s.current.dragEnd < 400) return;
          toggle();
        }}
        className="pointer-events-auto absolute left-[12px] top-0 flex h-6 w-6 touch-none items-start justify-center rounded-full before:absolute before:-inset-[10px] before:content-['']"
        style={{ transform: `translate3d(0, ${REST}px, 0)` }}
      >
        <span className="mt-0 block h-4 w-4 rounded-full border border-[var(--line-2)] bg-[var(--invert-bg)]" />
      </button>
    </div>
  );
}
