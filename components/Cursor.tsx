"use client";

import { useEffect, useRef, useState } from "react";
import { useSite } from "./SiteProvider";

/**
 * Context cursor: dot + lerped ring, `mix-blend-mode: difference`.
 * Targets opt in with data-cursor="view" | "drag" | "copy" | "link" | "cta".
 * Hidden on touch, in recruiter mode / reduced motion, and while the flashlight is on.
 */
export function Cursor() {
  const { motionOff, torch } = useSite();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState<string>("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches;
    const on = fine && !motionOff;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs matchMedia (client only)
    setEnabled(on);
    document.documentElement.dataset.cursor = on ? "on" : "off";
    if (!on) return;

    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0, visible = false;
    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const classify = (target: Element | null) => {
      const t = (target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button, input, textarea, [role=button]");
      const kind = t?.dataset.cursor ?? (t ? "link" : "");
      setMode(kind);
      setLabel(kind === "view" ? "View" : kind === "drag" ? "Drag" : kind === "copy" ? "Copy" : t?.dataset.cursorLabel ?? "");
    };
    const onScroll = () => visible && classify(document.elementFromPoint(mx, my));
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        dot.current?.style.setProperty("opacity", "1");
        ring.current?.style.setProperty("opacity", "1");
      }
      classify(e.target as Element);
    };
    const onLeave = () => {
      visible = false;
      dot.current?.style.setProperty("opacity", "0");
      ring.current?.style.setProperty("opacity", "0");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.dataset.cursor = "off";
    };
  }, [motionOff]);

  if (!enabled) return null;

  const big = mode === "view" || mode === "drag" || mode === "copy";
  const size = big ? 84 : mode === "link" ? 10 : mode === "cta" ? 0 : 36;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] mix-blend-difference" style={{ opacity: torch ? 0 : 1, transition: "opacity .3s" }}>
      <div ref={dot} className="absolute left-0 top-0 opacity-0" style={{ willChange: "transform" }}>
        <div
          className="-ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-[#f2f0eb]"
          style={{ opacity: big || mode === "link" ? 0 : 1, transition: "opacity .2s" }}
        />
      </div>
      <div ref={ring} className="absolute left-0 top-0 opacity-0" style={{ willChange: "transform" }}>
        <div
          className="label flex items-center justify-center rounded-full text-[11px] text-[#1c1c1b]"
          style={{
            width: size,
            height: size,
            marginLeft: -size / 2,
            marginTop: -size / 2,
            border: big || mode === "link" ? "none" : "1px solid #f2f0eb",
            background: big || mode === "link" ? "#f2f0eb" : "transparent",
            transition: "width .35s cubic-bezier(.16,1,.3,1), height .35s cubic-bezier(.16,1,.3,1), margin .35s cubic-bezier(.16,1,.3,1), background .2s",
          }}
        >
          {big ? label : ""}
        </div>
      </div>
    </div>
  );
}
