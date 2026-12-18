"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useSite } from "./SiteProvider";
import { rasterizeViewport } from "@/lib/raster";
import { getLenis } from "@/lib/lenis";

/**
 * Loader → ASCII flood → flashlight veil, on ONE full-screen canvas, so the hand-off is continuous.
 *
 *  0.0–0.3  grainy gradient, one pixel blinks in
 *  0.3–0.6  panel wipes in from the left
 *  0.6–1.6  LOADING... assembles block by block (ghost blocks flicker ahead); dots follow real progress
 *           (waits here until fonts + window load are done)
 *  1.6–2.0  word squashes vertically and glitches
 *  2.0–2.8  blocks shatter into glyphs, flood the screen as an ASCII render of the landing page,
 *           then the page decodes in a widening circle at the cursor — that circle IS the torch.
 *
 * Torch: ~220px soft hole that follows the cursor; characters scramble at its edge.
 * Lifts after the first scroll or 4s without movement. Light mode = room lit, no veil.
 */

// 3×7 / 4×7 / 1×7 bitmaps for an ultra-condensed LOADING...
const GLYPHS: Record<string, string[]> = {
  L: ["100", "100", "100", "100", "100", "100", "111"],
  O: ["111", "101", "101", "101", "101", "101", "111"],
  A: ["111", "101", "101", "111", "101", "101", "101"],
  D: ["110", "101", "101", "101", "101", "101", "110"],
  I: ["1", "1", "1", "1", "1", "1", "1"],
  N: ["1001", "1101", "1101", "1011", "1011", "1001", "1001"],
  G: ["111", "100", "100", "101", "101", "101", "111"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
};
const WORD = "LOADING...";
const RAMP = " .:-=+*#%@";
const SCRAMBLE = "@%#*+=-:.<>/\\|[]{}01";
const CELL_W = 9;
const CELL_H = 16;
const TORCH = 220;

type Block = { x: number; y: number; col: number; t: number; dot: number };

export function Intro() {
  const { theme, motionOff, setTorch } = useSite();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ phase: "init" as "init" | "loader" | "torch" | "lifting" | "off", theme });
  const restartTorch = useRef<(() => void) | null>(null);
  const liftRef = useRef<(() => void) | null>(null);

  // React to theme switches: lights on → lift the veil; lights off near the top → torch returns.
  useEffect(() => {
    const st = stateRef.current;
    const prev = st.theme;
    st.theme = theme;
    if (prev === theme) return;
    if (theme === "light" && (st.phase === "torch" || st.phase === "lifting")) liftRef.current?.();
    if (theme === "dark" && st.phase === "off" && !motionOff && scrollY < innerHeight * 0.4) restartTorch.current?.();
  }, [theme, motionOff]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const cover = coverRef.current!;
    const ctx = canvas.getContext("2d")!;
    const root = document.documentElement;
    const mode = root.dataset.intro as "loader" | "return" | "fade" | undefined;
    const st = stateRef.current;
    const lenis = () => getLenis();
    const touch = matchMedia("(pointer: coarse)").matches;
    let dpr = Math.min(devicePixelRatio || 1, 2);
    let W = innerWidth, H = innerHeight;
    let raf = 0;
    let killed = false;
    const cleanups: (() => void)[] = [];

    const css = (n: string) => getComputedStyle(root).getPropertyValue(n).trim();
    // colours cached per field build — never read computed styles inside per-cell loops
    const C = { veil: css("--veil"), text: css("--text"), font: "", loaderA: css("--loader-a"), loaderB: css("--loader-b"), loaderInk: css("--loader-ink"), loaderGhost: css("--loader-ghost") };

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const finish = () => {
      st.phase = "off";
      canvas.style.display = "none";
      cover.style.display = "none";
      setTorch(false);
      lenis()?.start();
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {}
    };

    // ── Reloaded mid-page (scroll restored): no intro, no veil.
    if (scrollY > innerHeight * 0.5) {
      canvas.style.display = "none";
      gsap.to(cover, { opacity: 0, duration: 0.3, onComplete: finish });
      return () => gsap.killTweensOf(cover);
    }

    // ── Reduced motion / recruiter: 300ms fade from black, nothing else.
    if (mode === "fade" || motionOff) {
      canvas.style.display = "none";
      gsap.to(cover, { opacity: 0, duration: 0.3, ease: "power2.out", onComplete: finish });
      return () => gsap.killTweensOf(cover);
    }

    // ── Shared ASCII field ───────────────────────────────────────────────
    let cols = 0, rows = 0;
    let field: Uint8Array = new Uint8Array(0); // ramp index per cell
    let fieldCanvas: HTMLCanvasElement | null = null;
    const font = () => `${CELL_H * 0.82}px ${css("--font-mono") || "monospace"}, monospace`;

    const buildField = () => {
      C.veil = css("--veil");
      C.text = css("--text");
      C.font = font();
      cols = Math.ceil(W / CELL_W);
      rows = Math.ceil(H / CELL_H);
      const hero = document.getElementById("top") ?? document.body;
      // Rasterize the real page (fonts loaded) and sample it to a character grid.
      const snap = rasterizeViewport(document.body, 1);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(snap, 0, 0, cols, rows);
      const d = sctx.getImageData(0, 0, cols, rows).data;
      const bgHex = css("--bg");
      const bgL = hexLum(bgHex);
      field = new Uint8Array(cols * rows);
      let seed = 3;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < cols * rows; i++) {
        const l = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
        const ink = Math.min(1, Math.abs(l - bgL) * 2.2); // distance from background = "signal"
        const v = ink > 0.04 ? 2 + Math.floor(ink * (RAMP.length - 2)) : rnd() < 0.05 ? 1 : 0; // sparse noise elsewhere
        field[i] = Math.min(RAMP.length - 1, v);
      }
      void hero;
      // Pre-render the settled field once; per-frame work is just a drawImage + the torch.
      fieldCanvas = document.createElement("canvas");
      fieldCanvas.width = W * dpr;
      fieldCanvas.height = H * dpr;
      const f = fieldCanvas.getContext("2d")!;
      f.setTransform(dpr, 0, 0, dpr, 0, 0);
      f.fillStyle = css("--veil");
      f.fillRect(0, 0, W, H);
      f.font = font();
      f.textBaseline = "top";
      const ink = css("--text");
      f.fillStyle = ink;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const v = field[y * cols + x];
          if (!v) continue;
          f.globalAlpha = v === 1 ? 0.12 : 0.16 + (v / RAMP.length) * 0.5;
          f.fillText(RAMP[v], x * CELL_W, y * CELL_H);
        }
      f.globalAlpha = 1;
    };

    // ── Torch ────────────────────────────────────────────────────────────
    let mx = W / 2, my = H * 0.45;
    let hole = 0; // current torch radius
    let lastMove = performance.now();
    const sweepStart = performance.now();

    const drawRing = (cx: number, cy: number, inner: number, outer: number, alpha: number) => {
      ctx.font = C.font;
      ctx.textBaseline = "top";
      ctx.fillStyle = C.text;
      const x0 = Math.max(0, Math.floor((cx - outer) / CELL_W)), x1 = Math.min(cols - 1, Math.ceil((cx + outer) / CELL_W));
      const y0 = Math.max(0, Math.floor((cy - outer) / CELL_H)), y1 = Math.min(rows - 1, Math.ceil((cy + outer) / CELL_H));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const px = x * CELL_W + CELL_W / 2, py = y * CELL_H + CELL_H / 2;
          const dist = Math.hypot(px - cx, py - cy);
          if (dist < inner || dist > outer) continue;
          const v = field[y * cols + x];
          if (!v && Math.random() > 0.25) continue;
          const k = 1 - (dist - inner) / (outer - inner);
          // dots near the torch scatter outward a little and settle back
          const push = k * 6;
          const nx = (px - cx) / (dist || 1), ny = (py - cy) / (dist || 1);
          ctx.fillStyle = C.veil;
          ctx.fillRect(x * CELL_W, y * CELL_H, CELL_W, CELL_H);
          ctx.fillStyle = C.text;
          ctx.globalAlpha = alpha * (0.25 + k * 0.6);
          ctx.fillText(SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0], x * CELL_W + nx * push, y * CELL_H + ny * push);
        }
      ctx.globalAlpha = 1;
    };

    const drawTorchFrame = () => {
      if (!fieldCanvas) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(fieldCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (hole > 2) {
        drawRing(mx, my, hole * 0.9, hole + 46, 1);
        ctx.globalCompositeOperation = "destination-out";
        const g = ctx.createRadialGradient(mx, my, hole * 0.55, mx, my, hole);
        // alpha mask for destination-out (not a colour)
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mx, my, hole, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        // neutral light, no tint (ink at low alpha, fading to nothing)
        const glow = ctx.createRadialGradient(mx, my, 0, mx, my, hole);
        glow.addColorStop(0, C.text);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.045;
        ctx.fillStyle = glow;
        ctx.fillRect(mx - hole, my - hole, hole * 2, hole * 2);
        ctx.globalAlpha = 1;
      }
    };

    const lift = () => {
      if (st.phase !== "torch") return;
      st.phase = "lifting";
      const o = { r: hole };
      gsap.to(o, {
        r: Math.hypot(W, H) * 1.1,
        duration: 0.8,
        ease: "power2.inOut",
        onUpdate: () => {
          hole = o.r;
          drawTorchFrame();
        },
        onComplete: () => {
          ctx.clearRect(0, 0, W, H);
          finish();
        },
      });
    };
    liftRef.current = lift;

    const torchLoop = () => {
      if (killed || st.phase !== "torch") return;
      const now = performance.now();
      if (touch) {
        // automatic sweep on touch devices
        const t = (now - sweepStart) / 1000;
        mx = W / 2 + Math.sin(t * 0.9) * W * 0.35;
        my = H * 0.45 + Math.sin(t * 1.7) * H * 0.25;
        lastMove = Math.max(lastMove, sweepStart); // sweep counts as idle
      }
      drawTorchFrame();
      if (now - lastMove > 4000) {
        lift();
        return;
      }
      raf = requestAnimationFrame(torchLoop);
    };

    const startTorch = (fromRadius: number) => {
      st.phase = "torch";
      setTorch(true);
      canvas.style.display = "block";
      cover.style.display = "none";
      lastMove = performance.now();
      const o = { r: fromRadius };
      gsap.to(o, { r: TORCH, duration: 0.5, ease: "expo.out", onUpdate: () => (hole = o.r) });
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(torchLoop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      lastMove = performance.now();
    };
    const onScrollIntent = () => {
      if (st.phase === "torch") lift();
    };
    const onScroll = () => {
      if (scrollY > 8) onScrollIntent();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "PageDown", " ", "End", "Tab"].includes(e.key)) onScrollIntent();
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("wheel", onScrollIntent, { passive: true });
    addEventListener("touchmove", onScrollIntent, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("keydown", onKey);
    cleanups.push(() => {
      removeEventListener("pointermove", onMove);
      removeEventListener("wheel", onScrollIntent);
      removeEventListener("touchmove", onScrollIntent);
      removeEventListener("scroll", onScroll);
      removeEventListener("keydown", onKey);
    });

    const onResize = () => {
      size();
      if (st.phase === "torch") buildField();
    };
    addEventListener("resize", onResize);
    cleanups.push(() => removeEventListener("resize", onResize));

    restartTorch.current = () => {
      if (killed) return;
      // let the theme transition paint before sampling the dark page
      setTimeout(() => {
        size();
        buildField();
        canvas.style.display = "block";
        startTorch(0);
      }, 750);
    };

    const ready = Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true })),
    ]);

    // ── Return visit: skip the loader, decode straight into the torch.
    if (mode === "return") {
      lenis()?.stop();
      ready.then(() => {
        if (killed) return;
        if (st.theme === "light") {
          gsap.to(cover, { opacity: 0, duration: 0.4, onComplete: finish });
          return;
        }
        buildField();
        drawTorchFrame();
        startTorch(0);
      });
      return () => {
        killed = true;
        cancelAnimationFrame(raf);
        cleanups.forEach((f) => f());
      };
    }

    // ── Full loader ─────────────────────────────────────────────────────
    st.phase = "loader";
    lenis()?.stop();
    canvas.style.display = "block";
    cover.style.display = "none";

    // Layout the word as blocks
    const letters = WORD.split("");
    let colsTotal = 0;
    letters.forEach((ch, i) => (colsTotal += GLYPHS[ch][0].length + (i < letters.length - 1 ? 1 : 0)));
    const bw = Math.max(5, Math.min((W * 0.62) / colsTotal, 26));
    const bh = bw * 2.6;
    const wordW = colsTotal * bw, wordH = 7 * bh;
    const ox = (W - wordW) / 2, oy = (H - wordH) / 2;
    const blocks: Block[] = [];
    let cx = 0;
    let dotIndex = 0;
    letters.forEach((ch) => {
      const g = GLYPHS[ch];
      const isDot = ch === ".";
      g.forEach((row, ry) =>
        row.split("").forEach((bit, rx) => {
          if (bit !== "1") return;
          const col = cx + rx;
          blocks.push({
            x: ox + col * bw,
            y: oy + ry * bh,
            col,
            // left-to-right assembly over 1s, a little jitter per block
            t: 0.6 + (col / colsTotal) * 0.85 + Math.random() * 0.12,
            dot: isDot ? ++dotIndex : 0,
          });
        })
      );
      cx += g[0].length + 1;
    });

    // Film noise tile
    const noise = document.createElement("canvas");
    noise.width = noise.height = 128;
    const nctx = noise.getContext("2d")!;
    const nimg = nctx.createImageData(128, 128);
    for (let i = 0; i < nimg.data.length; i += 4) {
      const v = Math.random() * 255;
      nimg.data[i] = nimg.data[i + 1] = nimg.data[i + 2] = v;
      nimg.data[i + 3] = 22;
    }
    nctx.putImageData(nimg, 0, 0);
    const noisePattern = ctx.createPattern(noise, "repeat")!;

    let progress = 0; // real load progress 0..1 (drives the dots)
    let loaded = false;
    ready.then(() => {
      loaded = true;
      progress = 1;
    });
    // fake-but-honest progress for the first two dots while waiting (fonts → images)
    document.fonts?.ready.then(() => (progress = Math.max(progress, 0.67)));
    setTimeout(() => (progress = Math.max(progress, 0.34)), 350);

    const tl = { t: 0, squash: 0, flood: 0, decode: 0 };
    let floodStarted = false;
    let start = performance.now();
    let pausedAt = -1;

    const LOADER_BG_A = C.loaderA;
    const LOADER_BG_B = C.loaderB;

    const drawLoader = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // grainy dark gradient
      const g = ctx.createRadialGradient(W * 0.3, H * 0.2, 0, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.7);
      g.addColorStop(0, LOADER_BG_A);
      g.addColorStop(1, LOADER_BG_B);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate((Math.random() * 128) | 0, (Math.random() * 128) | 0);
      ctx.fillStyle = noisePattern;
      ctx.fillRect(-128, -128, W + 256, H + 256);
      ctx.restore();

      // 0–0.3: single pixel blinks
      if (t < 0.6) {
        const on = t > 0.05 && Math.floor(t * 14) % 2 === 0;
        if (on || t > 0.3) {
          ctx.fillStyle = C.loaderInk;
          ctx.fillRect(ox - bw * 1.5, oy + wordH - bh * 0.6, bw * 0.6, bw * 0.6);
        }
      }
      // 0.3–0.6: panel wipes in from the left (ease-out)
      if (t > 0.3) {
        const p = Math.min(1, (t - 0.3) / 0.3);
        const e = 1 - Math.pow(1 - p, 3);
        ctx.fillStyle = C.loaderInk;
        ctx.globalAlpha = 0.045;
        ctx.fillRect(0, oy - bh, W * e, wordH + bh * 2);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(W * e - 1, oy - bh, 1, wordH + bh * 2);
        ctx.globalAlpha = 1;
      }

      // blocks with squash + glitch
      const sq = tl.squash; // 0..1
      const scaleY = 1 - sq * 0.86;
      const midY = oy + wordH / 2;
      const visibleDots = Math.ceil(progress * 3 - 0.001);
      for (const b of blocks) {
        if (b.dot && b.dot > visibleDots) continue;
        const dt = t - b.t;
        if (dt < -0.09) continue;
        let x = b.x;
        const y = midY + (b.y - midY) * scaleY, h = bh * scaleY;
        if (sq > 0) x += (Math.random() - 0.5) * sq * bw * 3 * (Math.random() < 0.3 ? 1 : 0);
        if (dt < 0) {
          // ghost block flickers ahead of the stroke
          if (Math.random() < 0.6) {
            ctx.fillStyle = C.loaderGhost;
            ctx.globalAlpha = 0.55;
            ctx.fillRect(x + (Math.random() < 0.5 ? bw : 0), y, bw - 1, h - 1);
            ctx.globalAlpha = 1;
          }
          continue;
        }
        ctx.fillStyle = C.loaderInk;
        ctx.fillRect(x, y, bw - 1, h - 1);
      }
      // glitch slices
      if (sq > 0.05) {
        for (let i = 0; i < 4; i++) {
          const sy = midY - (wordH * scaleY) / 2 + Math.random() * wordH * scaleY;
          const sh = 2 + Math.random() * 6;
          const off = (Math.random() - 0.5) * 40 * sq;
          try {
            ctx.drawImage(canvas, 0, sy * dpr, W * dpr, sh * dpr, off, sy, W, sh);
          } catch {}
        }
      }
    };

    const drawFlood = () => {
      if (!fieldCanvas) return;
      const wcx = ox + wordW / 2, wcy = oy + wordH / 2;
      const R = tl.flood * Math.hypot(W, H) * 0.75;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = C.veil;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // settled field inside R
      ctx.save();
      ctx.beginPath();
      ctx.arc(wcx, wcy, Math.max(0, R - 30), 0, Math.PI * 2);
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(fieldCanvas, 0, 0);
      ctx.restore();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // the word's blocks, now glyphs, plus a scrambling front
      ctx.font = C.font;
      ctx.textBaseline = "top";
      ctx.fillStyle = C.text;
      const midY = oy + wordH / 2;
      const scaleY = 0.14;
      for (const b of blocks) {
        if (tl.flood > 0.5) break;
        const y = midY + (b.y - midY) * scaleY;
        ctx.globalAlpha = 1 - tl.flood * 2;
        for (let gy = y; gy < y + bh * scaleY; gy += CELL_H)
          for (let gx = b.x; gx < b.x + bw; gx += CELL_W)
            ctx.fillText(RAMP[RAMP.length - 1 - ((Math.random() * 3) | 0)], gx, gy);
      }
      ctx.globalAlpha = 1;
      drawRing(wcx, wcy, Math.max(0, R - 30), R + 10, 1);
      // decode starts at the cursor as soon as the flood is over
      if (tl.decode > 0) {
        hole = tl.decode * TORCH;
        drawTorchFrame();
      }
    };

    const loop = () => {
      if (killed) return;
      const now = performance.now();
      let t = (now - start) / 1000;
      // real progress: hold at the end of step 3 until loaded
      if (t >= 1.6 && !loaded) {
        if (pausedAt < 0) pausedAt = now;
        t = 1.6;
      } else if (pausedAt >= 0) {
        start += now - pausedAt;
        pausedAt = -1;
        t = (now - start) / 1000;
      }
      tl.t = t;
      if (t < 2.0) {
        tl.squash = t > 1.6 ? Math.min(1, (t - 1.6) / 0.4) : 0;
        drawLoader(t);
      } else {
        if (!floodStarted) {
          floodStarted = true;
          buildField(); // sample the real landing page now that everything has loaded
        }
        tl.flood = Math.min(1, (t - 2.0) / 0.45);
        tl.decode = t > 2.35 ? Math.min(1, (t - 2.35) / 0.45) : 0;
        if (st.theme === "light") {
          // lights already on: the decode circle just keeps growing
          drawFlood();
          if (t > 2.8) {
            liftLight();
            return;
          }
        } else {
          drawFlood();
          if (t > 2.8) {
            hole = TORCH;
            st.phase = "torch";
            setTorch(true);
            lastMove = performance.now();
            lenis()?.start();
            try {
              sessionStorage.setItem("intro-seen", "1");
            } catch {}
            raf = requestAnimationFrame(torchLoop);
            return;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };

    const liftLight = () => {
      st.phase = "torch";
      hole = TORCH;
      lift();
    };

    // seed cursor position at screen centre until the pointer moves (touch = centre)
    mx = W / 2;
    my = H / 2;
    raf = requestAnimationFrame(loop);

    return () => {
      killed = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((f) => f());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* Server-rendered cover so there is never a flash of the un-veiled page before JS runs */}
      <div id="intro-cover" ref={coverRef} aria-hidden className="fixed inset-0 z-[80] bg-[var(--veil)]" />
      <canvas ref={canvasRef} aria-hidden data-raster-skip className="pointer-events-none fixed inset-0 z-[80] hidden" />
    </>
  );
}

function hexLum(hex: string) {
  const h = hex.replace("#", "");
  if (h.length < 6) return 0.1;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
