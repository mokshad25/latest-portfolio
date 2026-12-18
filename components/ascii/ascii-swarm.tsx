"use client";

import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/SiteProvider";
import { asciiMono, asciiSans } from "./fonts";
import { hash, noise, SH, TAU, TONAL, type ShapeKind } from "./shapes";
import { mix } from "./colors";
import { ring, RING_BAND, ringFresh } from "./ring-link";

/**
 * ASCII swarm: one fixed canvas of grid-aligned characters that travel between one shape per section.
 * Ported from references/ascii-swarm-prototype.html ("Textured" style).
 *
 * Sections carry data-ascii="<shape>"; each holds one empty [data-ascii-box] whose rect is the shape's box,
 * and whose computed opacity is the shape's strength (lets a box fall back to 35% where it must overlap copy).
 * The canvas sits over the page with a lighten (dark) / darken (light) blend, so it can never cover text.
 * Particles live in their section's local coordinates: they scroll with the page, and only travel on a switch.
 *
 * The hero's ASCII ring (components/hero/ascii-hero.tsx, shared through ring-link) is where the swarm comes from:
 * leaving the hero, the particles start on the ring's cells and fly to the first shape while the hero's ring fades;
 * coming back, they fly onto the ring and hand it back.
 */

const RAMP = " .:-+x*#%@";
const DARK = ["#A3A3A3", "#DCDCDC", "#FFFFFF"];
const CELL = 8;

type Pt = [x: number, y: number, w: number];
type Shape = { el: HTMLElement; box: HTMLElement; kind: ShapeKind; pts: Pt[]; w: number; h: number; alpha: number };


export function AsciiSwarm({ portrait }: { portrait?: string }) {
  const { recruiter, reducedMotion } = useSite();
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);

  // Client only: nothing is rendered on the server, so there is nothing to hydrate.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only mount gate
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted || recruiter) return;
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const RM = reducedMotion;
    const root = document.documentElement;
    const monoFam = asciiMono.style.fontFamily;
    const sansFam = asciiSans.style.fontFamily;

    let W = 0, H = 0, DPR = 1, CW = CELL, CH = CELL * 1.6, CAP = 14000;
    let atlas: Record<string, HTMLCanvasElement>[] = [];
    let shapes: Shape[] = [];
    let photo: HTMLImageElement | null = null;
    let N = 0;
    let px = new Float32Array(0), py = px, vx = px, vy = px, tx = px, ty = px, tw = px, ntx = px, nty = px, ntw = px, go = px, vis = px, cu = px;
    let has = new Uint8Array(0), nhas = has;
    // section index of each particle's coordinate frame, its pending target, and the target it holds (-1 = viewport)
    let fs = new Int16Array(0), nts = fs, ts = fs;
    let active = -2, mx = -9999, my = -9999, last = performance.now() / 1000;
    let sweepAt = -1, started = false, raf = 0, alive = true;
    // ring handoff: whether the swarm holds the ring (claim target), and when it started flying back onto it
    let claimTo = 0, returnAt = -1;
    const ox: number[] = [], oy: number[] = [];

    const sample = (el: HTMLElement): Shape | null => {
      const kind = el.dataset.ascii as ShapeKind;
      // the first box inside this section that does not belong to a nested shape section
      const own = [...el.querySelectorAll<HTMLElement>("[data-ascii-box]")].find((b) => b.closest("[data-ascii]") === el);
      if (!own || !SH[kind]) return null;
      // layout size, not the rect: a box can sit inside a scaled or transformed parent
      const bw = Math.max(1, own.offsetWidth | 0), bh = Math.max(1, own.offsetHeight | 0);
      const c = document.createElement("canvas");
      c.width = bw;
      c.height = bh;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.fillStyle = g.strokeStyle = "#fff";
      g.lineCap = "round";
      const usePhoto = kind === "portrait" && !!photo;
      if (usePhoto) {
        const p = photo!, s = Math.max(bw / p.width, bh / p.height), iw = p.width * s, ih = p.height * s;
        g.drawImage(p, (bw - iw) / 2, (bh - ih) / 2, iw, ih);
      } else SH[kind](g, bw, bh, { sans: sansFam, CH });
      const d = g.getImageData(0, 0, bw, bh).data;
      const at = (x: number, y: number) => {
        x = Math.min(bw - 1, Math.max(0, x | 0));
        y = Math.min(bh - 1, Math.max(0, y | 0));
        const i = (y * bw + x) * 4;
        return usePhoto ? (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255 : d[i + 3] / 255;
      };
      const nq = Math.floor(bw / CW), nr = Math.floor(bh / CH), C = new Float32Array(nq * nr);
      let lo = 1, hi = 0;
      for (let q = 0; q < nr; q++)
        for (let k = 0; k < nq; k++) {
          let v = 0;
          for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) v += at(k * CW + ((sx + 0.5) * CW) / 4, q * CH + ((sy + 0.5) * CH) / 4);
          v /= 16;
          C[q * nq + k] = v;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
      if (usePhoto) for (let i = 0; i < C.length; i++) C[i] = (C[i] - lo) / Math.max(0.001, hi - lo);
      const T = TONAL[kind] ? 0.26 : 0.28;
      const pts: Pt[] = [];
      for (let q = 0; q < nr; q++)
        for (let k = 0; k < nq; k++) {
          const v = C[q * nq + k];
          if (v >= T) pts.push([(k + 0.5) * CW, (q + 0.5) * CH, v]);
        }
      const alpha = Math.max(0, Math.min(1, parseFloat(getComputedStyle(own).opacity) || 1));
      return { el, box: own, kind, pts, w: bw, h: bh, alpha };
    };

    const alloc = (n: number) => {
      const old = N;
      const F = <T extends Float32Array | Uint8Array | Int16Array>(a: T, make: (k: number) => T) => {
        const z = make(n);
        z.set(a.subarray(0, Math.min(old, n)) as never);
        return z;
      };
      const f = (k: number) => new Float32Array(k), u = (k: number) => new Uint8Array(k), s = (k: number) => new Int16Array(k);
      px = F(px, f); py = F(py, f); vx = F(vx, f); vy = F(vy, f); tx = F(tx, f); ty = F(ty, f); tw = F(tw, f);
      ntx = F(ntx, f); nty = F(nty, f); ntw = F(ntw, f); go = F(go, f); vis = F(vis, f); cu = F(cu, f);
      has = F(has, u); nhas = F(nhas, u); fs = F(fs, s); nts = F(nts, s); ts = F(ts, s);
      for (let i = old; i < n; i++) {
        px[i] = W / 2;
        py[i] = H / 2;
        cu[i] = Math.random() < 0.5 ? -1 : 1;
        fs[i] = nts[i] = ts[i] = -1;
      }
      N = n;
    };

    const offsets = () => {
      for (let k = 0; k < shapes.length; k++) {
        const r = shapes[k].box.getBoundingClientRect();
        const d = r.top + r.height / 2 - H / 2;
        ox[k] = r.left;
        oy[k] = r.top + (RM ? 0 : Math.max(-40, Math.min(40, -d * 0.35)));
      }
    };
    const OX = (k: number) => (k < 0 ? 0 : ox[k]);
    const OY = (k: number) => (k < 0 ? 0 : oy[k]);

    const rebuild = () => {
      const els = [...document.querySelectorAll<HTMLElement>("[data-ascii]")];
      const prev = shapes;
      shapes = els.map(sample).filter((s): s is Shape => !!s);
      // particle frames index the old list: move them to the viewport frame before it changes
      if (prev.length) {
        const pox: number[] = [], poy: number[] = [];
        for (let k = 0; k < prev.length; k++) {
          const r = prev[k].box.getBoundingClientRect();
          pox[k] = r.left;
          poy[k] = r.top;
        }
        for (let i = 0; i < N; i++) {
          if (fs[i] >= 0) {
            px[i] += pox[fs[i]] ?? 0;
            py[i] += poy[fs[i]] ?? 0;
          }
          fs[i] = nts[i] = ts[i] = -1;
          has[i] = nhas[i] = 0;
          go[i] = 0;
        }
      }
      const need = Math.min(CAP, Math.max(0, ...shapes.map((s) => s.pts.length)));
      if (need > N) alloc(need);
      active = -2;
    };

    const retarget = (k: number, instant: boolean) => {
      const now = performance.now() / 1000;
      if (k < 0) {
        for (let i = 0; i < N; i++) {
          nhas[i] = 0;
          nts[i] = ts[i];
          go[i] = now + (instant ? 0 : Math.random() * 0.6);
        }
        return;
      }
      offsets();
      const s = shapes[k], n = Math.min(s.pts.length, N);
      const cx = ox[k] + s.w / 2, cy = oy[k] + s.h / 2;
      const ang = new Float32Array(N);
      for (let i = 0; i < N; i++) ang[i] = Math.atan2(py[i] + OY(fs[i]) - cy, px[i] + OX(fs[i]) - cx);
      const P = Array.from({ length: N }, (_, i) => i).sort((a, b) => ang[a] - ang[b]);
      const Q = s.pts
        .slice(0, n)
        .map((p) => [p[0], p[1], p[2], Math.atan2(p[1] + oy[k] - cy, p[0] + ox[k] - cx)])
        .sort((a, b) => a[3] - b[3]);
      for (let i = 0; i < N; i++) {
        nhas[i] = 0;
        nts[i] = ts[i];
        go[i] = now + (instant ? 0 : Math.random() * 0.6);
      }
      for (let j = 0; j < n; j++) {
        const i = P[Math.floor((j * N) / n)];
        ntx[i] = Q[j][0];
        nty[i] = Q[j][1];
        ntw[i] = Q[j][2];
        nhas[i] = 1;
        nts[i] = k;
        if (instant) {
          fs[i] = k;
          px[i] = Q[j][0];
          py[i] = Q[j][1];
          vx[i] = vy[i] = 0;
        }
      }
    };

    const buildAtlas = () => {
      const light = root.dataset.theme === "light";
      let cols = DARK;
      if (light) {
        const cs = getComputedStyle(root);
        const t = cs.getPropertyValue("--text").trim() || "#181818";
        const m = cs.getPropertyValue("--text-muted").trim() || "#3a3a3a";
        cols = [m, mix(t, m), t];
      }
      cv.style.mixBlendMode = light ? "darken" : "lighten";
      const cw = Math.ceil(CW * DPR), ch = Math.ceil(CH * DPR);
      atlas = cols.map((col) => {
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

    let lastW = 0, lastH = 0;
    const size = (force: boolean) => {
      const w = innerWidth, h = innerHeight;
      if (!force && w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      W = w;
      H = h;
      DPR = Math.min(2, devicePixelRatio || 1);
      CW = W < 700 ? 5 : CELL; // phones: fine enough cells for the hero headline to read
      CH = CW * 1.6;
      CAP = W < 700 ? 7000 : 14000;
      cv.width = W * DPR;
      cv.height = H * DPR;
      buildAtlas();
      rebuild();
    };

    // a point on the hero's ring band for particle i (viewport px): spread round it by index, across it by hash
    const ringPt = (i: number): [number, number] => {
      const a = (i / Math.max(1, N)) * TAU;
      const off = (hash(i * 1.31, 7.17) - 0.5) * RING_BAND * 1.2;
      return [ring.gx + Math.cos(a) * (ring.rx + off), ring.gy + Math.sin(a) * (ring.ry + off)];
    };
    // leaving the hero: every particle starts on the ring, held in place until its flight begins
    const seedFromRing = () => {
      for (let i = 0; i < N; i++) {
        const [x, y] = ringPt(i);
        px[i] = tx[i] = x;
        py[i] = ty[i] = y;
        vx[i] = vy[i] = 0;
        fs[i] = ts[i] = -1;
        tw[i] = 0.3;
        has[i] = 1;
        vis[i] = Math.min(1, ring.on);
      }
    };
    // back to the hero: fly onto the ring (targets follow it each frame), then fade as the ring takes over
    const returnToRing = (now: number) => {
      for (let i = 0; i < N; i++) {
        const [x, y] = ringPt(i);
        ntx[i] = x;
        nty[i] = y;
        ntw[i] = 0.3;
        nhas[i] = vis[i] > 0.02 ? 1 : 0;
        nts[i] = -1;
        go[i] = now + Math.random() * 0.2;
      }
      returnAt = now;
    };

    // the last shape section in page order that contains the viewport centre: a nested one (More inside
    // Projects) wins. None = the swarm fades out.
    const pick = () => {
      const c = H / 2;
      let best = -1;
      for (let k = 0; k < shapes.length; k++) {
        const s = shapes[k];
        const r = s.el.getBoundingClientRect();
        if (r.top <= c && r.bottom >= c) best = k;
      }
      return best;
    };

    const frame = () => {
      if (!alive) return;
      const now = performance.now() / 1000, dt = Math.min(0.05, now - last), t = now;
      last = now;
      const best = pick();
      if (best !== active) {
        const fromHero = best >= 0 && (active === -1 || !started) && !RM && ringFresh(now);
        if (fromHero) {
          // already flying back onto the ring: just turn round; otherwise start from the ring's cells
          if (returnAt < 0) seedFromRing();
          returnAt = -1;
          retarget(best, false);
          started = true;
          claimTo = 1;
        } else if (best < 0 && active >= 0 && !RM && ringFresh(now)) {
          returnToRing(now);
        } else {
          const first = !started && best >= 0;
          retarget(best, first || RM);
          if (first) {
            started = true;
            if (!RM) sweepAt = now;
          }
          returnAt = -1;
          if (best < 0) claimTo = 0;
        }
        active = best;
      }
      if (returnAt >= 0) {
        // the ring moves with the page: keep the targets on it; hand over once landed (or after 0.9s)
        if (ringFresh(now)) {
          for (let i = 0; i < N; i++)
            if (ts[i] < 0 && has[i]) {
              const [x, y] = ringPt(i);
              tx[i] = x;
              ty[i] = y;
            }
        }
        if (now - returnAt > 0.9 || !ringFresh(now)) {
          for (let i = 0; i < N; i++) {
            has[i] = nhas[i] = 0;
            go[i] = 0;
          }
          claimTo = 0;
          returnAt = -1;
        }
      }
      ring.claim += (claimTo - ring.claim) * Math.min(1, dt * 6);
      offsets();
      let sweep = 1e9;
      if (sweepAt >= 0) {
        const p = Math.min(1, (now - sweepAt) / 1.8);
        sweep = W * (-0.1 + 1.35 * (1 - (1 - p) ** 2));
        if (p >= 1) sweepAt = -1;
      }
      const K = 9;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const cwP = CW * DPR, chP = CH * DPR, flick = !RM;
      for (let i = 0; i < N; i++) {
        if (go[i] && now >= go[i]) {
          // take the new target, carrying the position over into its section's frame
          const k = nts[i];
          if (nhas[i] && k !== fs[i]) {
            px[i] += OX(fs[i]) - OX(k);
            py[i] += OY(fs[i]) - OY(k);
            fs[i] = k;
          }
          tx[i] = ntx[i];
          ty[i] = nty[i];
          tw[i] = ntw[i];
          has[i] = nhas[i];
          ts[i] = nts[i];
          go[i] = 0;
        }
        let moving = false;
        if (has[i]) {
          const dx = tx[i] - px[i], dy = ty[i] - py[i], ds = Math.hypot(dx, dy);
          if (ds < 0.6 && Math.abs(vx[i]) + Math.abs(vy[i]) < 4) {
            px[i] = tx[i];
            py[i] = ty[i];
            vx[i] = vy[i] = 0;
          } else {
            moving = ds > CH;
            vx[i] += dx * K * dt;
            vy[i] += dy * K * dt;
            if (ds > 40 && !RM) {
              vx[i] += (-dy / ds) * cu[i] * 70 * dt;
              vy[i] += (dx / ds) * cu[i] * 70 * dt;
            }
            const dm = Math.exp(-4.6 * dt);
            vx[i] *= dm;
            vy[i] *= dm;
            px[i] += vx[i] * dt;
            py[i] += vy[i] * dt;
          }
        }
        const X = px[i] + OX(fs[i]), Y = py[i] + OY(fs[i]);
        const want = has[i] && X < sweep ? 1 : 0;
        vis[i] += (want - vis[i]) * Math.min(1, dt * (want ? 6 : 3));
        if (vis[i] < 0.02) continue;
        if (X < -CW || Y < -CH || X > W + CW || Y > H + CH) continue;
        const gx = Math.round(X / CW - 0.5), gy = Math.round(Y / CH - 0.5);
        let lvl = 0.18 + tw[i] * 0.7 + noise(gx * 0.09 + t * 0.05, gy * 0.09 - t * 0.04) * (RM ? 0 : 1) * 0.16;
        if (RM) lvl += 0.08;
        if (flick) {
          const tick = Math.floor(t * 1.5 + hash(gx, gy) * 7);
          lvl += (hash(gx + tick * 17.31, gy) - 0.5) * 0.2;
          if (hash(gx * 1.7 + tick * 3.13, gy * 1.7) < 0.06) continue;
        }
        const ex = X - mx, ey = Y - my, e2 = ex * ex + ey * ey;
        if (e2 < 12100) {
          const k = 1 - Math.sqrt(e2) / 110;
          lvl += k * 0.45 + (RM ? 0 : (hash(gx + Math.floor(t * 12), gy) - 0.5) * k * 0.6);
        }
        if (moving) lvl *= 0.92;
        lvl = Math.max(0, Math.min(0.999, lvl));
        const ch = RAMP[Math.floor(lvl * RAMP.length)];
        if (ch === " ") continue;
        const sa = ts[i] >= 0 ? shapes[ts[i]]?.alpha ?? 1 : fs[i] >= 0 ? shapes[fs[i]]?.alpha ?? 1 : 1;
        ctx.globalAlpha = vis[i] * (0.6 + 0.4 * lvl) * sa;
        ctx.drawImage(atlas[lvl < 0.4 ? 0 : lvl < 0.75 ? 1 : 2][ch], gx * cwP, gy * chP);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        mx = e.clientX;
        my = e.clientY;
      } else mx = my = -9999;
    };
    const onLeave = () => (mx = my = -9999);
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => size(false), 200);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && alive) {
        last = performance.now() / 1000;
        raf = requestAnimationFrame(frame);
      }
    };
    const themeObs = new MutationObserver(() => buildAtlas());
    themeObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    // a box whose own size changes (fonts settling, layout shifts) is re-sampled; the address bar never does this
    let ro: ResizeObserver | null = null;
    let roT = 0;
    const watchBoxes = () => {
      ro?.disconnect();
      ro = new ResizeObserver(() => {
        clearTimeout(roT);
        roT = window.setTimeout(() => {
          const moved = shapes.some((s) => {
            return Math.abs(s.box.offsetWidth - s.w) > 8 || Math.abs(s.box.offsetHeight - s.h) > 8;
          });
          if (moved) rebuild();
        }, 250);
      });
      shapes.forEach((s) => ro!.observe(s.box));
    };

    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);

    const fonts = Promise.all([document.fonts.load(`700 40px ${sansFam}`), document.fonts.load(`600 12px ${monoFam}`)]);
    const photoReady = portrait
      ? new Promise<void>((res) => {
          const img = new Image();
          img.onload = () => {
            photo = img;
            res();
          };
          img.onerror = () => res();
          img.src = portrait;
        })
      : Promise.resolve();
    Promise.race([Promise.all([fonts, photoReady]), new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (!alive) return;
      size(true);
      watchBoxes();
      last = performance.now() / 1000;
      if (!document.hidden) raf = requestAnimationFrame(frame);
    });

    return () => {
      alive = false;
      ring.claim = 0;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      clearTimeout(roT);
      ro?.disconnect();
      themeObs.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mounted, recruiter, reducedMotion, portrait]);

  if (!mounted || recruiter) return null;
  return (
    <canvas
      ref={ref}
      data-ascii-swarm=""
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full"
      style={{ zIndex: 30 }}
    />
  );
}

export default AsciiSwarm;
