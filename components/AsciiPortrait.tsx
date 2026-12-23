"use client";

import { useEffect, useRef } from "react";
import { loadImage } from "@/lib/dither";

/**
 * Animated cell portrait after 21st.dev's "BONDZ" ASCII look (lego cells, cellSize 3):
 * white blocks on charcoal, halftone baked in, then flicker + glitch + scanlines per frame.
 * The luminance grid and the static layer are built once per size; frames only add motion.
 */

const CELL = 3; // CSS px per cell (spec cellSize)
const BG = [0x21, 0x21, 0x21]; // --charcoal-800, the card stays charcoal in both themes
const INVERT = true; // spec `invert`: on a dark card that means bright photo = bright block
const FPS = 22;
const HALFTONE = 0.1; // spec halftone 10
const SCANLINES = 0.7; // spec scanLines 70
const GLITCH = 0.2; // spec glitch 20
const FLICKER = 0.7; // spec animIntensity 70

// Framing: zoom past cover-fit and centre on the face, which also crops the photo's bottom-right corner.
const ZOOM = 1.18;
const FOCUS = { x: 0.47, y: 0.36 };

// Tone mapping, tuned by eye (the spec's -100 brightness/contrast are on 21st.dev's own scale).
const GAMMA = 1.5;
const LIGHT = { x: 0.48, y: 0.44, r: 0.56 }; // radial falloff: face and collar lit, the rest falls to shadow
const EDGE = [0.08, 0.6]; // smoothstep window: below = shadow, above = full highlight
const AMBIENT = 0.035; // faint cell grid left in the shadows

type Grid = { cols: number; rows: number; lum: Float32Array };

function sampleGrid(img: HTMLImageElement, cols: number, rows: number): Grid {
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const sw = img.naturalWidth, sh = img.naturalHeight;
  const scale = Math.max(cols / sw, rows / sh) * ZOOM;
  const dw = sw * scale, dh = sh * scale;
  const dx = Math.min(0, Math.max(cols - dw, cols / 2 - FOCUS.x * dw));
  const dy = Math.min(0, Math.max(rows - dh, rows / 2 - FOCUS.y * dh));
  ctx.drawImage(img, dx, dy, dw, dh);
  const d = ctx.getImageData(0, 0, cols, rows).data;
  const n = cols * rows;
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    // Red-leaning luminance lifts skin over the grey-green shirt.
    raw[i] = (0.5 * r + 0.42 * g + 0.08 * b) / 255;
  }
  // Normalise to the 2nd–98th percentile.
  const sorted = Float32Array.from(raw).sort();
  const lo = sorted[Math.floor(n * 0.02)], hi = sorted[Math.floor(n * 0.98)];
  const span = Math.max(1e-3, hi - lo);
  const aspect = rows / cols;
  const lum = new Float32Array(n);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      let l = Math.min(1, Math.max(0, (raw[i] - lo) / span));
      l = Math.pow(l, GAMMA);
      const dx2 = x / cols - LIGHT.x, dy2 = (y / rows - LIGHT.y) * aspect;
      const fall = Math.max(0, 1 - Math.hypot(dx2, dy2) / LIGHT.r);
      l *= 0.25 + 0.75 * fall * fall * (3 - 2 * fall);
      const e = Math.min(1, Math.max(0, (l - EDGE[0]) / (EDGE[1] - EDGE[0])));
      l = AMBIENT + (1 - AMBIENT) * e * e * (3 - 2 * e);
      lum[i] = INVERT ? l : 1 - l;
    }
  }
  return { cols, rows, lum };
}

/** Lego cells with a lighter stud pixel, halftone dot screen baked in. */
function buildLayer(grid: Grid, W: number, H: number, cellPx: number) {
  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  const ctx = layer.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const p = img.data;
  for (let i = 0; i < W * H; i++) {
    p[i * 4] = BG[0]; p[i * 4 + 1] = BG[1]; p[i * 4 + 2] = BG[2]; p[i * 4 + 3] = 255;
  }
  const gap = 1; // one device px between blocks
  const block = cellPx - gap;
  const k = Math.PI / 2;
  for (let cy = 0; cy < grid.rows; cy++) {
    for (let cx = 0; cx < grid.cols; cx++) {
      let a = grid.lum[cy * grid.cols + cx];
      if (a <= 0) continue;
      const s = Math.cos((cx + cy) * k) * Math.cos((cx - cy) * k); // 45° screen
      a *= 1 - HALFTONE * (0.5 - 0.5 * s);
      const x0 = Math.round(cx * cellPx), y0 = Math.round(cy * cellPx);
      for (let yy = 0; yy < block; yy++) {
        const y = y0 + yy;
        if (y >= H) break;
        for (let xx = 0; xx < block; xx++) {
          const x = x0 + xx;
          if (x >= W) break;
          const stud = xx === 0 && yy === 0 ? 1.15 : 1;
          const t = Math.min(1, a * stud);
          const o = (y * W + x) * 4;
          p[o] = BG[0] + (255 - BG[0]) * t;
          p[o + 1] = BG[1] + (255 - BG[1]) * t;
          p[o + 2] = BG[2] + (255 - BG[2]) * t;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return layer;
}

function scanPattern(ctx: CanvasRenderingContext2D, dpr: number) {
  const period = Math.max(2, Math.round(3 * dpr));
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = period;
  const g = c.getContext("2d")!;
  g.fillStyle = `rgba(0,0,0,${0.42 * SCANLINES})`;
  g.fillRect(0, 0, 1, Math.max(1, Math.round(dpr)));
  return ctx.createPattern(c, "repeat")!;
}

export function AsciiPortrait({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current, cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let img: HTMLImageElement | null = null;
    let layer: HTMLCanvasElement | null = null;
    let scan: CanvasPattern | null = null;
    let cellPx = CELL;
    let visible = false;
    let raf = 0;
    let last = 0;
    let alive = true;

    const frame = (animate: boolean) => {
      if (!layer || !scan) return;
      const W = cv.width, H = cv.height;
      ctx.globalAlpha = 1;
      ctx.drawImage(layer, 0, 0);
      if (animate) {
        const bg = `rgb(${BG.join(",")})`;
        ctx.fillStyle = bg;
        // Flicker: global jitter, a few dimmed bands, and scattered cells dropping out.
        ctx.globalAlpha = Math.random() * 0.08 * FLICKER;
        ctx.fillRect(0, 0, W, H);
        const bands = 1 + Math.floor(Math.random() * 3);
        for (let b = 0; b < bands; b++) {
          ctx.globalAlpha = Math.random() * 0.4 * FLICKER;
          const bh = cellPx * (2 + Math.floor(Math.random() * 10));
          ctx.fillRect(0, Math.random() * H, W, bh);
        }
        const cols = Math.ceil(W / cellPx), rows = Math.ceil(H / cellPx);
        const drops = Math.floor(cols * rows * 0.02 * FLICKER);
        ctx.globalAlpha = 0.55;
        for (let k = 0; k < drops; k++) {
          ctx.fillRect(Math.floor(Math.random() * cols) * cellPx, Math.floor(Math.random() * rows) * cellPx, cellPx, cellPx);
        }
        ctx.globalAlpha = 1;
        // Glitch: now and then shove a few thin slices sideways for a single frame.
        if (Math.random() < GLITCH * 0.4) {
          const n = 1 + Math.floor(Math.random() * 3);
          for (let s = 0; s < n; s++) {
            const sh = cellPx * (1 + Math.floor(Math.random() * 4));
            const sy = Math.floor(Math.random() * (H - sh));
            const dx = (Math.random() < 0.5 ? -1 : 1) * cellPx * (1 + Math.floor(Math.random() * 3));
            ctx.drawImage(cv, 0, sy, W, sh, dx, sy, W, sh);
          }
        }
      }
      ctx.fillStyle = scan;
      ctx.fillRect(0, 0, W, H);
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const step = 1000 / FPS;
      if (t - last < step) return;
      last = t - ((t - last) % step);
      frame(true);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const sync = () => {
      stop();
      if (!layer) return;
      if (motion.matches || !visible) frame(false);
      else raf = requestAnimationFrame(loop);
    };

    const build = () => {
      if (!img) return;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      cv.width = W;
      cv.height = H;
      cellPx = CELL * dpr;
      const grid = sampleGrid(img, Math.floor(r.width / CELL), Math.floor(r.height / CELL));
      layer = buildLayer(grid, W, H, cellPx);
      scan = scanPattern(ctx, dpr);
      sync();
    };

    loadImage(src)
      .then((i) => {
        if (!alive) return;
        img = i;
        build();
      })
      .catch(() => {});

    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(build, 120);
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    motion.addEventListener("change", sync);

    return () => {
      alive = false;
      stop();
      clearTimeout(t);
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, [src]);

  return (
    <div ref={box} className={`relative h-full w-full overflow-hidden ${className}`}>
      <canvas ref={canvas} role="img" aria-label={alt} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
