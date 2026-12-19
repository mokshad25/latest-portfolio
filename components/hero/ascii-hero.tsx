"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSite } from "@/components/SiteProvider";
import { asciiMono } from "@/components/ascii/fonts";
import { glyphColors } from "@/components/ascii/colors";
import { noise, TAU, hash } from "@/components/ascii/shapes";
import { ring, RING_BAND } from "@/components/ascii/ring-link";
import { heroFont } from "./fonts";

gsap.registerPlugin(ScrollTrigger);

/**
 * The landing: MOKSHAD KANAUJIA assembles from sliced letters (three horizontal slices per letter that slide in
 * and click together) inside the ASCII ring with its three comets, with three small corner labels. Scrolling
 * then moves the name up onto the header's name while Experience rises over the hero as a panel.
 *
 * The h1 is the in-flow name (server rendered). In motion mode the animated copy lives in a fixed layer on
 * <body> (aria-hidden): the iris frame is sticky, so anything inside it sits under the rising Experience panel,
 * and the name has to stay above it all the way to the header.
 *
 * Reduced motion and recruiter mode: the solid name, a still ring, no counter; scrolling fades the hero out.
 */

const RAMP = " .:-+x*#%@";
const DARK = ["#7C7C7C", "#C9C9C9", "#FFFFFF"];
const COMETS = [
  { s: 0.42, o: 0 },
  { s: -0.3, o: 2.1 },
  { s: 0.24, o: 4.2 },
];
const LINES = ["Mokshad", "Kanaujia"];

const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Largest font size (px) at which the name's widest line is 86vw, also kept within half the screen's height. */
function fitName(el: HTMLElement) {
  el.style.fontSize = "100px";
  // rows: one on wide screens (both words), two under 700px
  const rows = new Map<number, { l: number; r: number }>();
  for (const l of el.querySelectorAll<HTMLElement>("[data-line]")) {
    const b = l.getBoundingClientRect(), k = Math.round(b.top), row = rows.get(k);
    rows.set(k, row ? { l: Math.min(row.l, b.left), r: Math.max(row.r, b.right) } : { l: b.left, r: b.right });
  }
  const w = Math.max(...[...rows.values()].map((row) => row.r - row.l));
  const fs = Math.min((100 * innerWidth * 0.86) / Math.max(1, w), (innerHeight * 0.5) / Math.max(1, rows.size));
  return Math.floor(fs * 10) / 10;
}

export function AsciiHero() {
  const { motionOff } = useSite();
  const [mounted, setMounted] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const hintInRef = useRef<HTMLParagraphElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only portal gate
  useEffect(() => setMounted(true), []);
  const animated = mounted && !motionOff;

  useEffect(() => {
    if (!mounted) return;
    const still = motionOff;
    const hero = heroRef.current!, cv = cvRef.current!, ctx = cv.getContext("2d")!, h1 = h1Ref.current!;
    const labels = labelsRef.current!, count = countRef.current!, hint = hintRef.current!, hintIn = hintInRef.current!;
    const layer = layerRef.current, name = nameRef.current;
    const root = document.documentElement;
    const iris = hero.closest<HTMLElement>("[data-iris]");
    const monoFam = asciiMono.style.fontFamily;
    const shown = (still ? h1 : name)!;

    let W = 0, H = 0, DPR = 1, CW = 8, CH = 12.8, cols = 0, rows = 0;
    let trail = new Float32Array(0);
    let atlas: Record<string, HTMLCanvasElement>[] = [];
    let lx = -1, ly = -1;
    let last = performance.now() / 1000;
    const t0 = last;
    let raf = 0, alive = true, ready = false, onScreen = true, running = false;
    // ring fade-in during the entrance (0 to 1), and the scroll move's progress (0 to 1)
    const ringIn = { v: still ? 1 : 0 };
    let moveP = 0;

    /* ───────── Name size and slices ───────── */
    const fit = () => {
      const fs = fitName(still ? h1 : name!);
      h1.style.fontSize = `${fs}px`;
      if (name) {
        name.style.fontSize = `${fs}px`;
        // slice edges on whole pixels (letters share one height)
        const l = name.querySelector<HTMLElement>("[data-ltr]");
        const h = l ? l.offsetHeight : fs;
        name.style.setProperty("--s1", `${Math.round(h / 3)}px`);
        name.style.setProperty("--s2", `${Math.round((2 * h) / 3)}px`);
      }
    };

    /* ───────── Canvas: ring and trail ───────── */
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
      // px, not inset 0: while the iris opens, fixed resolves against its scaled (and taller) view
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cols = Math.ceil(W / CW) + 1;
      rows = Math.ceil(H / CH) + 1;
      trail = new Float32Array(cols * rows);
      buildAtlas();
      fit();
    };

    const stamp = (x: number, y: number) => {
      const R = 70;
      const c0 = Math.max(0, Math.floor((x - R) / CW)), c1 = Math.min(cols - 1, Math.ceil((x + R) / CW));
      const r0 = Math.max(0, Math.floor((y - R) / CH)), r1 = Math.min(rows - 1, Math.ceil((y + R) / CH));
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) {
          const dx = (c + 0.5) * CW - x, dy = (r + 0.5) * CH - y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < R) {
            const v = (1 - d / R) ** 1.5, i = r * cols + c;
            if (v > trail[i]) trail[i] = v;
          }
        }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ready) return;
      const mx = e.clientX, my = e.clientY;
      if (lx < 0) {
        lx = mx;
        ly = my;
      }
      const d = Math.hypot(mx - lx, my - ly), n = Math.max(1, Math.ceil(d / 10));
      for (let k = 1; k <= n; k++) stamp(lx + ((mx - lx) * k) / n, ly + ((my - ly) * k) / n);
      lx = mx;
      ly = my;
    };
    const onLeave = () => {
      lx = ly = -1;
    };

    const draw = (nowS: number) => {
      const dt = Math.min(0.05, nowS - last), t = still ? 0 : nowS - t0;
      last = nowS;
      const hr = hero.getBoundingClientRect();
      let fade = Math.max(0, Math.min(1, hr.bottom / (H * 0.9)));
      if (still) {
        // no move: the hero simply fades as it scrolls away, and the header shows
        const p = sm(0, 1, -hr.top / (H * 0.5));
        fade *= 1 - p;
        hero.style.setProperty("--hero-fade", String(1 - p));
        root.toggleAttribute("data-hero-docked", p >= 0.5);
      }
      // the ring hugs the name wherever it is (it follows and shrinks with it on the move)
      const g = shown.getBoundingClientRect();
      const s = shown.offsetWidth ? g.width / shown.offsetWidth : 1;
      const gx = g.left + g.width / 2, gy = g.top + g.height / 2;
      const rx = g.width / 2 + W * 0.08 * s, ry = g.height / 2 + H * 0.14 * s, avgR = (rx + ry) / 2;
      const ringOn = ringIn.v * (1 - sm(0, 0.5, moveP));
      const ringVis = ringOn * (1 - (still ? 0 : ring.claim));
      const nameOn = still || (ringIn.v > 0.2 && moveP < 0.95);
      const tick = Math.floor(t * (still ? 0 : 12)), slow = Math.floor(t * 1.5);
      const decay = Math.exp(-dt * 1.8);

      ring.live = fade > 0.01 && ringOn > 0.01;
      ring.gx = gx;
      ring.gy = gy;
      ring.rx = rx;
      ring.ry = ry;
      ring.on = ringOn * fade;
      ring.t = performance.now() / 1000;

      ctx.clearRect(0, 0, cv.width, cv.height);
      if (fade <= 0.01) {
        for (let i = 0; i < trail.length; i++) trail[i] *= decay;
        return;
      }
      const cwP = CW * DPR, chP = CH * DPR;
      // only rows the ring band or a trail can reach need the ring test
      const bandTop = gy - ry - RING_BAND, bandBot = gy + ry + RING_BAND;
      for (let r = 0; r < rows; r++) {
        const cy = (r + 0.5) * CH;
        const inBand = ringVis > 0.01 && cy > bandTop && cy < bandBot;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c, cx = (c + 0.5) * CW;
          trail[i] *= decay;
          let lvl = 0, src = 0;
          if (inBand) {
            const dx = (cx - gx) / rx, dy = (cy - gy) / ry, e = Math.sqrt(dx * dx + dy * dy), band = Math.abs(e - 1) * avgR;
            if (band < RING_BAND) {
              const f = 1 - band / RING_BAND, a = Math.atan2(dy, dx);
              let v = 0.17 + 0.1 * noise(a * 3 + t * 0.5, 0);
              for (const cm of COMETS) {
                const h = cm.o + t * cm.s * (still ? 0 : 1);
                let d = (cm.s > 0 ? h - a : a - h) % TAU;
                if (d < 0) d += TAU;
                v += Math.exp(-d * 2.2) * 0.95;
              }
              const sv = Math.min(1, v) * f * ringVis;
              if (sv > lvl) {
                lvl = sv;
                src = 2;
              }
            }
          }
          const tv = trail[i];
          if (tv > 0.04) {
            let sv = tv * 0.95;
            if (nameOn && cx > g.left - 20 && cx < g.right + 20 && cy > g.top - 20 && cy < g.bottom + 20) sv *= 0.3;
            if (sv > lvl) {
              lvl = sv;
              src = 3;
            }
          }
          if (lvl < 0.08) continue;
          const jit = src === 2 ? (hash(c + slow * 17.31, r) - 0.5) * 0.2 : (hash(c + tick * 3.7, r + tick) - 0.5) * 0.35;
          const L = Math.max(0, Math.min(0.999, lvl + jit));
          const ch = RAMP[Math.floor(L * RAMP.length)];
          if (ch === " ") continue;
          ctx.globalAlpha = fade * (0.55 + 0.45 * L);
          ctx.drawImage(atlas[L < 0.4 ? 0 : L < 0.75 ? 1 : 2][ch], c * cwP, r * chP);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      if (!alive || !running) return;
      draw(performance.now() / 1000);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still || running || !ready || !onScreen || document.hidden) return;
      running = true;
      last = performance.now() / 1000;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const redraw = () => {
      if (still && ready) draw(performance.now() / 1000);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) start();
      else {
        stop();
        ctx.clearRect(0, 0, cv.width, cv.height);
        trail.fill(0);
        ring.live = false;
      }
    });
    io.observe(hero);

    /* ───────── Entrance (time) and move (scroll) ───────── */
    let entrance: gsap.core.Timeline | null = null;
    let move: gsap.core.Timeline | null = null;
    let st: ScrollTrigger | null = null;
    let irisObs: MutationObserver | null = null;

    const solid = () => {
      name?.setAttribute("data-solid", "");
      hero.setAttribute("data-entered", "");
    };

    const runEntrance = () => {
      if (entrance || !name) return;
      const slices = [...name.querySelectorAll<HTMLElement>("[data-slice]")];
      const n = { v: 0 };
      const tl = gsap.timeline({ onComplete: solid });
      slices.forEach((el) => {
        const mid = el.dataset.slice === "1";
        tl.fromTo(
          el,
          { x: (Math.random() < 0.5 ? -1 : 1) * rand(30, 90), opacity: 0 },
          { x: 0, opacity: 1, duration: rand(0.9, 1.1), ease: "expo.out" },
          rand(0, 0.42) + (mid ? 0.08 : 0),
        );
      });
      const T = tl.duration();
      // glitch settle: two or three slices jump sideways and snap back once, in the last 200ms
      const picks = [...slices].sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.5 ? 2 : 3);
      picks.forEach((el, k) => {
        const at = T - 0.2 + k * 0.04;
        tl.to(el, { x: (Math.random() < 0.5 ? -1 : 1) * rand(6, 12), duration: 0.03, ease: "none" }, at);
        tl.to(el, { x: 0, duration: 0.06, ease: "power2.out" }, at + 0.03);
      });
      tl.to(ringIn, { v: 1, duration: Math.min(1.2, T), ease: "power2.out" }, 0.15);
      tl.to(n, { v: 100, duration: T, ease: "power1.inOut", onUpdate: () => (count.textContent = `Loading ${Math.round(n.v)}%`) }, 0);
      tl.to(count, { opacity: 0, duration: 0.3, ease: "power1.out" }, T);
      tl.to(hintIn, { opacity: 1, duration: 0.4, ease: "power1.out" }, T);
      entrance = tl;
      // arriving mid-page (restored scroll): no entrance to watch, just the end state
      if ((st?.progress ?? 0) > 0.02) tl.progress(1);
    };

    // where the name lands: the header's name, or its monogram where the name is hidden (narrow screens)
    const target = () => {
      const pickEl = (sel: string) => {
        const el = document.querySelector<HTMLElement>(sel);
        const r = el?.getBoundingClientRect();
        return el && r && r.width > 0 ? r : null;
      };
      const nm = pickEl("[data-header-name]");
      const t = nm ?? pickEl("[data-header-mark]");
      const bw = name!.offsetWidth, bh = name!.offsetHeight;
      if (!t) return { x: 0, y: -innerHeight / 2 + 28, s: 0.1 };
      const s = nm ? t.width / bw : Math.min((t.width * 0.8) / bw, (t.height * 0.8) / bh);
      return { x: t.left + t.width / 2 - innerWidth / 2, y: t.top + t.height / 2 - innerHeight / 2, s };
    };

    const setupMove = () => {
      if (!iris || !name) return;
      const run = iris.querySelector<HTMLElement>(".iris-run");
      const begin = () => iris.getBoundingClientRect().top + scrollY + (run?.offsetHeight ?? 0);
      let tgt = target();
      move = gsap.timeline({ paused: true });
      move
        .to(labels, { opacity: 0, duration: 0.1, ease: "none" }, 0)
        .to(hint, { opacity: 0, duration: 0.04, ease: "none" }, 0)
        .to(name, { x: () => tgt.x, y: () => tgt.y, scale: () => tgt.s, duration: 0.9, ease: "power2.inOut" }, 0)
        .to(name, { opacity: 0, duration: 0.1, ease: "none" }, 0.9);
      st = ScrollTrigger.create({
        start: begin,
        end: () => begin() + hero.offsetHeight - innerHeight,
        scrub: true,
        animation: move,
        invalidateOnRefresh: true,
        onRefreshInit: () => {
          tgt = target();
        },
        onUpdate: (self) => {
          moveP = self.progress;
          // the big name crossfades into the real one: the header shows from here
          root.toggleAttribute("data-hero-docked", self.progress >= 0.9);
        },
      });
      moveP = st.progress;
      root.toggleAttribute("data-hero-docked", st.progress >= 0.9);
    };

    // the animated layer shows only while the iris is open onto the hero
    const syncIris = () => {
      const open = !iris || iris.dataset.arrived === "true";
      layer?.toggleAttribute("data-open", open);
      // while the iris closes again, the in-flow h1 (clipped and zoomed with it) stands in for the name
      hero.toggleAttribute("data-iris-open", open);
      if (open) runEntrance();
    };

    /* ───────── Wiring ───────── */
    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => {
        size();
        ScrollTrigger.refresh();
        redraw();
      }, 150);
    };
    const themeObs = new MutationObserver(() => {
      buildAtlas();
      redraw();
    });
    themeObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    if (!still) {
      addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    } else addEventListener("scroll", redraw, { passive: true });
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);

    const fonts = Promise.all([document.fonts.load(`600 12px ${monoFam}`), document.fonts.load(`700 100px ${heroFont.style.fontFamily}`)]);
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (!alive) return;
      size();
      ready = true;
      if (still) {
        redraw();
        return;
      }
      setupMove();
      ScrollTrigger.refresh();
      syncIris();
      if (iris) {
        irisObs = new MutationObserver(syncIris);
        irisObs.observe(iris, { attributes: true, attributeFilter: ["data-arrived"] });
      }
      start();
    });

    return () => {
      alive = false;
      stop();
      ring.live = false;
      clearTimeout(rt);
      io.disconnect();
      themeObs.disconnect();
      irisObs?.disconnect();
      entrance?.kill();
      st?.kill();
      move?.kill();
      root.removeAttribute("data-hero-docked");
      hero.style.removeProperty("--hero-fade");
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("scroll", redraw);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [mounted, motionOff]);

  const lines = (sliced: boolean) =>
    LINES.map((word, li) => (
      <span key={word}>
        {li > 0 && " "}
        <span data-line className="ascii-hero-line">
          {sliced
            ? [...word.toUpperCase()].map((ch, i) => (
                <span key={i} data-ltr className="ascii-hero-ltr">
                  <span className="ascii-hero-base">{ch}</span>
                  {[0, 1, 2].map((k) => (
                    <span key={k} data-slice={k} className={`ascii-hero-slice ascii-hero-s${k}`}>
                      {ch}
                    </span>
                  ))}
                </span>
              ))
            : word}
        </span>
      </span>
    ));

  return (
    <section ref={heroRef} id="hero" aria-labelledby="hero-title" data-animated={animated || undefined} className="ascii-hero relative bg-[var(--bg)]">
      <canvas ref={cvRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-0" />
      <div className="ascii-hero-stick sticky top-0 z-[1] h-svh">
        <div
          ref={labelsRef}
          className="ascii-hero-fade absolute inset-x-0 top-0 grid grid-cols-3 items-start gap-4 px-[var(--gutter)] pt-[28px] text-[13px] leading-[1.4] text-[var(--text-muted)]"
        >
          <span>AI engineer</span>
          <span className="text-center">Chennai, India</span>
          <span ref={countRef} aria-hidden="true" className="ascii-hero-count text-right tabular-nums">
            Loading 0%
          </span>
        </div>
        <div className="ascii-hero-fade absolute inset-0 grid place-items-center">
          <h1 ref={h1Ref} id="hero-title" className={`ascii-hero-name ascii-hero-h1 ${heroFont.className}`}>
            {lines(false)}
          </h1>
        </div>
        <div ref={hintRef} className="ascii-hero-fade absolute inset-x-0 bottom-[28px] text-center">
          <p ref={hintInRef} aria-hidden="true" className="ascii-hero-hint m-0 text-[14px] text-[var(--text-muted)]">
            Scroll
          </p>
        </div>
      </div>
      {animated &&
        createPortal(
          <div ref={layerRef} aria-hidden="true" className="ascii-hero-layer pointer-events-none fixed inset-0 z-[45] grid place-items-center">
            <div ref={nameRef} className={`ascii-hero-name ${heroFont.className}`}>
              {lines(true)}
            </div>
          </div>,
          document.body,
        )}
      <style>{`
        .ascii-hero { height: 200svh; }
        .ascii-hero-name {
          margin: 0; text-align: center; color: var(--text); text-transform: uppercase;
          font-weight: 700; font-stretch: 125%; font-variation-settings: "wdth" 125;
          letter-spacing: -0.02em; line-height: 1; white-space: nowrap;
          font-size: 6.4vw;
        }
        .ascii-hero-line { display: inline-block; }
        @media (max-width: 699px) {
          .ascii-hero-name { font-size: 13vw; }
          .ascii-hero-line { display: block; }
        }
        .ascii-hero[data-animated] .ascii-hero-h1 { opacity: 0; }
        .ascii-hero[data-animated][data-entered]:not([data-iris-open]) .ascii-hero-h1 { opacity: 1; }
        .ascii-hero-layer { opacity: 0; visibility: hidden; }
        .ascii-hero-layer[data-open] { opacity: 1; visibility: visible; }
        .ascii-hero-ltr { position: relative; display: inline-block; }
        .ascii-hero-base { visibility: hidden; }
        .ascii-hero-slice { position: absolute; left: 0; top: 0; opacity: 0; will-change: transform, opacity; }
        .ascii-hero-s0 { clip-path: inset(-0.3em -0.3em calc(100% - var(--s1, 33.33%) - 1px) -0.3em); }
        .ascii-hero-s1 { clip-path: inset(var(--s1, 33.33%) -0.3em calc(100% - var(--s2, 66.67%) - 1px) -0.3em); }
        .ascii-hero-s2 { clip-path: inset(var(--s2, 66.67%) -0.3em -0.3em -0.3em); }
        /* assembled: one solid copy per letter, no seams */
        [data-solid] .ascii-hero-base { visibility: visible; }
        [data-solid] .ascii-hero-slice { display: none; }
        .ascii-hero[data-animated] .ascii-hero-hint { opacity: 0; }
        .ascii-hero-fade { opacity: var(--hero-fade, 1); }
        html[data-recruiter="on"] .ascii-hero { height: 100svh; }
        html[data-recruiter="on"] .ascii-hero-count { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .ascii-hero { height: 100svh; }
          .ascii-hero-count { display: none; }
        }
      `}</style>
    </section>
  );
}

export default AsciiHero;
