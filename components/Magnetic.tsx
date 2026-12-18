"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useSite } from "./SiteProvider";

/**
 * Pulls its child toward the cursor within `radius` px (max `strength` px) and springs back.
 * The inner label (any descendant with [data-magnetic-inner]) moves ~1.6× for depth.
 */
export function Magnetic({
  children,
  radius = 80,
  strength = 10,
  className = "",
}: {
  children: ReactNode;
  radius?: number;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { motionOff } = useSite();

  useEffect(() => {
    const el = ref.current;
    if (!el || motionOff || matchMedia("(pointer: coarse)").matches) return;
    const inner = el.querySelector<HTMLElement>("[data-magnetic-inner]");
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (inner) inner.style.transform = `translate3d(${x * 0.6}px, ${y * 0.6}px, 0)`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const reach = radius + Math.max(r.width, r.height) / 2;
      const d = Math.hypot(dx, dy);
      if (d < reach) {
        const f = 1 - d / reach;
        tx = (dx / reach) * strength * (0.6 + f);
        ty = (dy / reach) * strength * (0.6 + f);
      } else {
        tx = 0;
        ty = 0;
      }
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      el.style.transform = "";
      if (inner) inner.style.transform = "";
    };
  }, [motionOff, radius, strength]);

  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}
