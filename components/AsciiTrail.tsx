"use client";

import { useEffect, useRef } from "react";
import { useSite } from "@/components/SiteProvider";
import { asciiMono } from "@/components/ascii/fonts";
import { glyphColors } from "@/components/ascii/colors";

const RAMP = " .:-+x*#%@";
const DARK = ["#7C7C7C", "#C9C9C9", "#FFFFFF"];
/** Brush radius, px. */
const RADIUS = 70;

const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * The ASCII cursor trail (moved out of the old landing hero): a mouse leaves a short-lived smear of glyphs
 * across the whole page. One fixed canvas over the content, never taking clicks; the loop runs only while
 * something is still fading. Elements marked [data-trail-dim] (the hero name) dim the trail over them.
 * Off for touch, reduced motion and recruiter mode.
 */
export function AsciiTrail() {
  const { motionOff } = useSite();
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (motionOff) return;
    const cv = cvRef.current!, ctx = cv.getContext("2d")!;
    const root = document.documentElement;
    const monoFam = asciiMono.style.fontFamily;

    let W = 0, H = 0, DPR = 1, CW = 8, CH = 12.8, cols = 0, rows = 0;
    let trail = new Float32Array(0);
    let atlas: Record<string, HTMLCanvasElement>[] = [];
    let lx = -1, ly = -1, last = performance.now() / 1000;
    const t0 = last;
    let raf = 0, running = false, alive = true;

    const buildAtlas = () => {
      const cw = Math.ceil(CW * DPR), ch = Math.ceil(CH * DPR);
      atlas = glyphColors(root, DARK).map((col) => {
        const m: Record<string, HTMLCanvasElement> = {};
        for (const c of RAMP) {
          if (c === " ") continue;
          const a = document.createElement("canvas");
          a.width = cw;
          a.height = ch;
          const g = a.getContext("2d")!;
          g.font = `600 ${ch * 0.7}px ${monoFam}, ui-monospace, monospace`;
          g.fillStyle = col;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(c, cw / 2, ch / 2);
          m[c] = a;
        }
        return m;
      });
    };

    const size = () => {
      W = innerWidth;
      H = innerHeight;
      DPR = Math.min(2, devicePixelRatio || 1);
      CW = W < 700 ? 7 : 8;
      CH = CW * 1.6;
      cv.width = W * DPR;
      cv.height = H * DPR;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cols = Math.ceil(W / CW) + 1;
      rows = Math.ceil(H / CH) + 1;
      trail = new Float32Array(cols * rows);
      buildAtlas();
    };

    const stamp = (x: number, y: number) => {
      const c0 = Math.max(0, Math.floor((x - RADIUS) / CW)), c1 = Math.min(cols - 1, Math.ceil((x + RADIUS) / CW));
      const r0 = Math.max(0, Math.floor((y - RADIUS) / CH)), r1 = Math.min(rows - 1, Math.ceil((y + RADIUS) / CH));
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const dx = (c + 0.5) * CW - x, dy = (r + 0.5) * CH - y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < RADIUS) {
            const v = (1 - d / RADIUS) ** 1.5, i = r * cols + c;
            if (v > trail[i]) trail[i] = v;
          }
        }
    };

    const draw = (nowS: number) => {
      const dt = Math.min(0.05, nowS - last), t = nowS - t0;
      last = nowS;
      const decay = Math.exp(-dt * 1.8), tick = Math.floor(t * 12);
      const dims = [...document.querySelectorAll<HTMLElement>("[data-trail-dim]")]
        .map((el) => el.getBoundingClientRect())
        .filter((b) => b.width > 0 && b.bottom > 0 && b.top < H);
      const cwP = CW * DPR, chP = CH * DPR;
      let live = false;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let r = 0; r < rows; r++) {
        const cy = (r + 0.5) * CH;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let v = trail[i];
          if (v <= 0.01) {
            trail[i] = 0;
            continue;
          }
          v *= decay;
          trail[i] = v;
          live = true;
          if (v <= 0.04) continue;
          const cx = (c + 0.5) * CW;
          let lvl = v * 0.95;
          for (const b of dims) if (cx > b.left - 20 && cx < b.right + 20 && cy > b.top - 20 && cy < b.bottom + 20) lvl *= 0.3;
          if (lvl < 0.08) continue;
          const L = Math.max(0, Math.min(0.999, lvl + (hash(c + tick * 3.7, r + tick) - 0.5) * 0.35));
          const ch = RAMP[Math.floor(L * RAMP.length)];
          if (ch === " ") continue;
          ctx.globalAlpha = 0.55 + 0.45 * L;
          ctx.drawImage(atlas[L < 0.4 ? 0 : L < 0.75 ? 1 : 2][ch], c * cwP, r * chP);
        }
      }
      ctx.globalAlpha = 1;
      return live;
    };

    const loop = () => {
      if (!alive) return;
      if (draw(performance.now() / 1000)) raf = requestAnimationFrame(loop);
      else running = false;
    };
    const wake = () => {
      if (running || !alive) return;
      running = true;
      last = performance.now() / 1000;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const mx = e.clientX, my = e.clientY;
      if (lx < 0) {
        lx = mx;
        ly = my;
      }
      const d = Math.hypot(mx - lx, my - ly), n = Math.max(1, Math.ceil(d / 10));
      for (let k = 1; k <= n; k++) stamp(lx + ((mx - lx) * k) / n, ly + ((my - ly) * k) / n);
      lx = mx;
      ly = my;
      wake();
    };
    const onLeave = () => {
      lx = ly = -1;
    };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(size, 150);
    };
    const themeObs = new MutationObserver(buildAtlas);
    themeObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    size();
    document.fonts.load(`600 12px ${monoFam}`).then(() => alive && buildAtlas());
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      themeObs.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", onResize);
      ctx.clearRect(0, 0, cv.width, cv.height);
    };
  }, [motionOff]);

  return <canvas ref={cvRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[var(--z-sticky)]" />;
}

export default AsciiTrail;
