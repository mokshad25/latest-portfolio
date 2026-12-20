"use client";

import { useEffect, useRef } from "react";
import { useSite } from "../SiteProvider";
import s from "./footer.module.css";

/*
 * "MOKSHAD" in scratchy chalk on a canvas, with monochrome line-art doodles in an SVG on top.
 * Ported closely from references/footer-prototype.html (second script).
 */

const NAME = "MOKSHAD";
const BGF = "var(--f-bg)";

/* keyframes sit in the SVG's own <style> so the inline animation names below match them */
const KEYFRAMES = `
@keyframes fd-blinkA{0%,92%,100%{opacity:1}95%{opacity:.15}}
@keyframes fd-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@keyframes fd-swing{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-10deg)}}
@keyframes fd-steam{0%{transform:translateY(6%);opacity:0}30%{opacity:.9}100%{transform:translateY(-22%);opacity:0}}
@keyframes fd-tw{0%,100%{transform:scale(.6);opacity:.35}50%{transform:scale(1.1);opacity:1}}
@keyframes fd-tail{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
@keyframes fd-eyes{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}`;

const D: Record<string, string> = {
  robot: `<g class="d-anim" style="animation:fd-bob 2.8s ease-in-out infinite">
 <line x1="50" y1="22" x2="50" y2="9"/><circle cx="50" cy="6" r="5" fill="currentColor" class="d-anim" style="animation:fd-blinkA 2.2s infinite"/>
 <rect x="12" y="38" width="7" height="16" rx="2" fill="${BGF}"/><rect x="81" y="38" width="7" height="16" rx="2" fill="${BGF}"/>
 <rect x="18" y="22" width="64" height="50" rx="12" fill="${BGF}"/>
 <rect x="27" y="31" width="46" height="31" rx="7" fill="${BGF}"/>
 <g class="d-anim" style="animation:fd-eyes 4s infinite;transform-origin:50% 50%"><circle cx="40" cy="45" r="6" fill="${BGF}"/><circle cx="60" cy="45" r="6" fill="${BGF}"/><circle cx="42" cy="46" r="2.4" fill="currentColor"/><circle cx="62" cy="46" r="2.4" fill="currentColor"/></g>
 <path d="M43 55 Q50 60 57 55"/>
 <line x1="50" y1="72" x2="50" y2="77"/>
 <rect x="30" y="77" width="40" height="34" rx="8" fill="${BGF}"/><rect x="30" y="77" width="11" height="34" rx="6" fill="url(#fd-hatch)" stroke="none"/>
 <circle cx="57" cy="90" r="4"/><line x1="46" y1="101" x2="64" y2="101"/>
 <path d="M30 85 Q16 93 19 106"/>
 <g class="d-anim" style="animation:fd-swing 1.6s ease-in-out infinite;transform-origin:0% 100%"><path d="M70 85 Q86 80 90 66"/><circle cx="90" cy="63" r="3.5" fill="${BGF}"/></g>
 <line x1="41" y1="111" x2="41" y2="126"/><line x1="59" y1="111" x2="59" y2="126"/><path d="M33 128 h14 M53 128 h14"/></g>`,
  duck: `<g class="d-anim" style="animation:fd-bob 2.2s ease-in-out infinite">
 <path d="M8 50 Q4 80 38 80 L70 80 Q98 76 92 48 Q88 42 78 45 Q68 50 62 45 Q38 38 8 50Z" fill="${BGF}"/>
 <path d="M8 50 L1 38 L15 44"/>
 <path d="M28 58 Q44 50 58 62 Q44 69 28 58Z" fill="url(#fd-hatch)"/>
 <circle cx="72" cy="28" r="18" fill="${BGF}"/>
 <path d="M88 26 Q101 27 100 34 Q93 39 86 34Z" fill="currentColor"/>
 <g class="d-anim" style="animation:fd-eyes 5s infinite;transform-origin:50% 50%"><circle cx="76" cy="24" r="2.8" fill="currentColor"/></g>
 <path d="M64 33 Q68 36 72 34"/></g>`,
  mug: `<g>
 <g class="d-anim" style="animation:fd-steam 2.6s ease-in infinite"><path d="M34 32 q-6 -8 0 -15 q6 -7 0 -14"/></g>
 <g class="d-anim" style="animation:fd-steam 2.6s ease-in .9s infinite"><path d="M48 30 q-6 -8 0 -15 q6 -7 0 -14"/></g>
 <g class="d-anim" style="animation:fd-steam 2.6s ease-in 1.7s infinite"><path d="M62 32 q-6 -8 0 -15 q6 -7 0 -14"/></g>
 <path d="M73 52 Q91 52 89 68 Q87 83 70 82" fill="none"/>
 <path d="M18 40 L22 95 Q23 100 30 100 L62 100 Q69 100 70 95 L74 40Z" fill="${BGF}"/>
 <ellipse cx="46" cy="40" rx="28" ry="5" fill="${BGF}"/>
 <path d="M24 86 L68 86 L67 95 Q66 99 61 99 L31 99 Q26 99 25 95Z" fill="url(#fd-hatch)" stroke="none"/>
 <text x="46" y="73" text-anchor="middle" style="font-family:var(--font-mono),monospace" font-weight="600" font-size="15" fill="currentColor" stroke="none">&lt;/&gt;</text></g>`,
  me: `<g>
 <g class="d-anim" style="animation:fd-swing 1.9s ease-in-out infinite;transform-origin:50% 0%"><path d="M51 96 L49 150"/><path d="M41 153 Q41 146 49 147 Q58 148 57 154 Z" fill="currentColor"/></g>
 <g class="d-anim" style="animation:fd-swing 1.9s ease-in-out -.95s infinite;transform-origin:50% 0%"><path d="M69 96 L71 150"/><path d="M63 153 Q63 146 71 147 Q80 148 79 154 Z" fill="currentColor"/></g>
 <path d="M38 62 Q60 55 82 62 L86 98 L34 98Z" fill="${BGF}"/>
 <path d="M48 84 h24 v9 h-24z" fill="url(#fd-hatch)"/><path d="M55 63 v10 M65 63 v10"/>
 <path d="M38 70 Q27 84 32 98"/><path d="M82 70 Q93 84 88 98"/>
 <circle cx="60" cy="38" r="22" fill="${BGF}"/>
 <path d="M38 34 Q40 12 60 13 Q82 12 83 34 Q76 25 69 29 Q63 20 55 28 Q48 22 38 34Z" fill="currentColor"/>
 <path d="M36 30 Q60 -4 84 30" fill="none"/>
 <rect x="32" y="29" width="9" height="17" rx="3.5" fill="currentColor"/><rect x="79" y="29" width="9" height="17" rx="3.5" fill="currentColor"/>
 <g class="d-anim" style="animation:fd-eyes 3.6s infinite;transform-origin:50% 50%"><circle cx="52" cy="41" r="2.8" fill="currentColor"/><circle cx="68" cy="41" r="2.8" fill="currentColor"/></g>
 <path d="M52 50 Q60 57 68 50"/></g>`,
  cat: `<g>
 <g class="d-anim" style="animation:fd-tail 3s ease-in-out infinite;transform-origin:0% 100%"><path d="M70 112 Q100 112 96 84 Q94 68 84 74" fill="none"/></g>
 <path d="M30 118 Q22 82 40 66 L66 66 Q82 82 74 118Z" fill="${BGF}"/>
 <path d="M32 92 Q36 104 34 116" />
 <path d="M26 42 L28 12 L44 28 Q52 24 60 28 L76 12 L78 42 Q78 66 52 66 Q26 66 26 42Z" fill="${BGF}"/>
 <path d="M30 20 L33 31 M74 20 L71 31"/>
 <g class="d-anim" style="animation:fd-eyes 4.4s .6s infinite;transform-origin:50% 50%"><circle cx="42" cy="44" r="4" fill="currentColor"/><circle cx="62" cy="44" r="4" fill="currentColor"/></g>
 <path d="M50 52 l2 2 l2 -2 M52 54 q-3 4 -7 2 M52 54 q3 4 7 2"/>
 <path d="M24 50 L8 47 M24 55 L9 57 M80 50 L96 47 M80 55 L95 57"/>
 <path d="M22 34 Q52 -4 82 34" fill="none"/><rect x="18" y="32" width="9" height="15" rx="3.5" fill="currentColor"/><rect x="77" y="32" width="9" height="15" rx="3.5" fill="currentColor"/>
 <path d="M42 118 v-9 M60 118 v-9"/></g>`,
  bug: `<g><path d="M8 18 L2 22 M8 14 L1 13 M30 18 L36 22 M30 14 L37 13 M14 20 L12 26 M24 20 L26 26"/><ellipse cx="19" cy="15" rx="12" ry="8" fill="${BGF}"/><line x1="19" y1="7" x2="19" y2="23"/><circle cx="33" cy="12" r="5" fill="currentColor"/><path d="M35 8 Q38 2 42 3 M37 9 Q42 6 44 8"/></g>`,
  star: `<path d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z" fill="currentColor" stroke="none"/>`,
};

interface Geo {
  W: number;
  H: number;
  L: number;
  F: number;
  base: number;
  sx: number;
  ex: number;
  xs: number[];
  ws: number[];
  DPR: number;
}

export function ChalkName() {
  const { theme, motionOff } = useSite();
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const motionRef = useRef(motionOff);
  const layoutRef = useRef<() => void>(() => {});

  useEffect(() => {
    motionRef.current = motionOff;
  }, [motionOff]);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const cv = cvRef.current!;
    const svg = svgRef.current!;
    const RM = () => motionRef.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = (n: string) => getComputedStyle(wrap).getPropertyValue(n).trim();
    const fam = () => getComputedStyle(document.documentElement).getPropertyValue("--font-chalk").trim() || '"Archivo Black"';
    let variants: HTMLCanvasElement[] = [];
    let vi = 0;
    let geo: Geo | null = null;
    let alive = true;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    let bugEl: SVGGElement | null = null;
    let bugState: { x: number; dir: number; min: number; max: number; s: number } | null = null;
    const placeBug = () => {
      if (!bugEl || !bugState) return;
      const b = bugState;
      bugEl.setAttribute("transform", b.dir > 0 ? `translate(${b.x.toFixed(1)} 0)` : `translate(${(b.x + 44 * b.s).toFixed(1)} 0) scale(-1 1)`);
    };

    function paint() {
      if (!geo || !variants.length) return;
      const g = cv.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(variants[vi], 0, 0);
    }

    function layout() {
      if (!alive) return;
      const DPR = Math.min(2, devicePixelRatio || 1);
      const W = wrap.clientWidth;
      if (!W) return;
      const g = cv.getContext("2d")!;
      const FAM = fam();
      let F = 200;
      const sp = () => F * 0.015;
      const meas = () => {
        g.font = `${F}px ${FAM}`;
        return [...NAME].map((c) => g.measureText(c).width);
      };
      let ws = meas();
      let tot = ws.reduce((a, b) => a + b, 0) + sp() * (NAME.length - 1);
      F = Math.min(320, (F * (W * (W < 600 ? 0.72 : 0.8))) / tot);
      ws = meas();
      tot = ws.reduce((a, b) => a + b, 0) + sp() * (NAME.length - 1);
      const L = g.measureText("M").actualBoundingBoxAscent;
      const top = L * 1.1;
      const H = Math.round(top + L + L * 0.3);
      const base = top + L;
      const sx = (W - tot) / 2;
      const xs: number[] = [];
      let x = sx;
      ws.forEach((w) => {
        xs.push(x);
        x += w + sp();
      });
      cv.width = W * DPR;
      cv.height = H * DPR;
      cv.style.height = H + "px";
      geo = { W, H, L, F, base, sx, ex: sx + tot, xs, ws, DPR };
      // per-letter hand-made wobble, fixed
      const wob = [...NAME].map(() => ({ r: (rnd() - 0.5) * 0.035, dy: (rnd() - 0.5) * L * 0.03 }));
      const ink = css("--f-ink");
      variants = [0, 1, 2].map(() => {
        const mk = (): [HTMLCanvasElement, CanvasRenderingContext2D] => {
          const c = document.createElement("canvas");
          c.width = W * DPR;
          c.height = H * DPR;
          const cx = c.getContext("2d")!;
          cx.setTransform(DPR, 0, 0, DPR, 0, 0);
          return [c, cx];
        };
        const [mc, m] = mk();
        const [tc, t] = mk();
        m.fillStyle = "#fff";
        m.textBaseline = "alphabetic";
        [...NAME].forEach((ch, i) => {
          for (let k = 0; k < 3; k++) {
            m.save();
            m.globalAlpha = k ? 0.55 : 1;
            m.translate(xs[i] + ws[i] / 2 + (rnd() - 0.5) * 1.6, base + wob[i].dy + (rnd() - 0.5) * 1.6);
            m.rotate(wob[i].r + (rnd() - 0.5) * 0.004);
            m.font = `${F}px ${FAM}`;
            m.textAlign = "center";
            m.fillText(ch, 0, 0);
            m.restore();
          }
        });
        // scratchy horizontal strokes
        t.strokeStyle = ink;
        t.lineCap = "round";
        for (let y = base - L - 8; y < base + 8; y += 2.4 + rnd() * 0.8) {
          let px = sx - 10;
          while (px < sx + tot + 10) {
            const len = 30 + rnd() * 160;
            const gap = rnd() < 0.07 ? 3 + rnd() * 7 : rnd() * 1.6;
            t.globalAlpha = 0.82 + rnd() * 0.18;
            t.lineWidth = 2 + rnd() * 1.6;
            t.beginPath();
            t.moveTo(px, y + (rnd() - 0.5) * 1.2);
            t.quadraticCurveTo(px + len / 2, y + (rnd() - 0.5) * 2.2, px + len, y + (rnd() - 0.5) * 1.2);
            t.stroke();
            px += len + gap;
          }
        }
        t.globalAlpha = 1;
        t.globalCompositeOperation = "destination-in";
        t.setTransform(1, 0, 0, 1, 0, 0);
        t.drawImage(mc, 0, 0);
        // grain
        t.globalCompositeOperation = "destination-out";
        t.setTransform(DPR, 0, 0, DPR, 0, 0);
        const n = Math.round((tot * L) / 110);
        for (let i = 0; i < n; i++) t.fillRect(sx + rnd() * tot, base - L + rnd() * L, 1 + rnd() * 1.2, 1 + rnd() * 1.2);
        return tc;
      });
      vi = vi % variants.length;
      paint();
      doodles();
    }

    function doodles() {
      if (!geo) return;
      const { W, H, L, base, sx, ex, xs, ws } = geo;
      const gy = base + 3;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const cx = (i: number) => xs[i] + ws[i] / 2;
      const put = (name: string, x: number, y: number, sc: number) =>
        `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})" filter="url(#fd-rough)">${D[name]}</g>`;
      let out = `<defs><style>${KEYFRAMES}</style><pattern id="fd-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width="1.4"/></pattern>
   <filter id="fd-rough" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence id="fd-turb" type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${1 + vi}"/><feDisplacementMap in="SourceGraphic" scale="${Math.max(1.5, L / 90).toFixed(1)}"/></filter></defs>`;
      out += `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">`;
      // ground line with tufts and pebbles
      let d = `M${W * 0.03} ${gy}`;
      for (let x = W * 0.03; x < W * 0.97; x += 24) d += ` Q${x + 12} ${gy + (rnd() - 0.5) * 2.4} ${x + 24} ${gy}`;
      out += `<path d="${d}" filter="url(#fd-rough)"/>`;
      xs.forEach((x0, i) => {
        [0.2, 0.8].forEach((f) => {
          const tx = x0 + ws[i] * f;
          out += `<path d="M${tx - 5} ${gy} l3 -${L * 0.06} M${tx} ${gy} l0 -${L * 0.08} M${tx + 5} ${gy} l-3 -${L * 0.06}" stroke-width="1.6"/>`;
        });
      });
      for (let i = 0; i < 9; i++) {
        const px = W * 0.08 + rnd() * W * 0.84;
        const py = gy + 10 + rnd() * L * 0.16;
        const r = 2.5 + rnd() * 3.5;
        out += `<ellipse cx="${px}" cy="${py}" rx="${r * 1.3}" ry="${r}" stroke-width="1.8"/>`;
      }
      // characters
      const rs = (L * 1.15) / 130;
      out += put("robot", sx - 100 * rs * 0.72, gy - 128 * rs, rs);
      const ds = (L * 0.58) / 80;
      out += put("duck", cx(1) - 50 * ds, base - L - 78 * ds + L * 0.03, ds);
      const ms = (L * 0.6) / 100;
      out += put("mug", cx(3) - 46 * ms + ws[3] * 0.08, gy - 100 * ms, ms);
      const es = (L * 0.95) / 98;
      out += put("me", cx(4) - 60 * es, base - L - 97 * es + L * 0.02, es);
      const cs = (L * 1.1) / 120;
      out += put("cat", ex - 100 * cs * 0.28, gy - 119 * cs, cs);
      const bs = (L * 0.2) / 26;
      out += `<g id="fd-bugwrap">${put("bug", 0, gy - 25 * bs, bs)}</g>`;
      // sparkles
      (
        [
          [cx(2), base - L * 1.55, 1],
          [sx + ws[0] * 0.3, base - L * 1.35, 0.7],
          [cx(6) - ws[6] * 0.1, base - L * 1.5, 0.8],
          [cx(5), base - L * 1.25, 0.55],
          [W * 0.5, gy + L * 0.35, 0.6],
          [ex + L * 0.15, base - L * 1.15, 0.6],
        ] as const
      ).forEach(([x, y, sc], i) => {
        out += `<g transform="translate(${x} ${y}) scale(${((sc * L) / 110).toFixed(3)})"><g class="d-anim" style="animation:fd-tw ${2 + i * 0.37}s ease-in-out ${i * 0.3}s infinite;transform-origin:50% 50%">${D.star}</g></g>`;
      });
      out += "</g>";
      svg.innerHTML = out;
      bugEl = svg.querySelector<SVGGElement>("#fd-bugwrap");
      const start = bugState ? Math.min(Math.max(bugState.x, xs[5] - ws[4] * 0.2), xs[6] - L * 0.1) : xs[5];
      bugState = { x: start, dir: bugState?.dir ?? 1, min: xs[5] - ws[4] * 0.2, max: xs[6] - L * 0.1, s: bs };
      placeBug();
    }
    layoutRef.current = layout;

    /* boil: cycle texture and the rough filter's seed a few times a second, only while on screen */
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);
    const boil = setInterval(() => {
      if (!visible || RM() || !variants.length) return;
      vi = (vi + 1) % variants.length;
      paint();
      svg.querySelector("#fd-turb")?.setAttribute("seed", String(1 + vi));
    }, 170);

    let last = performance.now();
    let raf = 0;
    const bugLoop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (bugState && !RM() && visible) {
        const b = bugState;
        b.x += b.dir * dt * 0.03;
        if (b.x > b.max) b.dir = -1;
        if (b.x < b.min) b.dir = 1;
        placeBug();
      }
      raf = requestAnimationFrame(bugLoop);
    };
    raf = requestAnimationFrame(bugLoop);

    let rt: ReturnType<typeof setTimeout>;
    let lastW = wrap.clientWidth;
    const ro = new ResizeObserver(() => {
      if (wrap.clientWidth === lastW) return;
      lastW = wrap.clientWidth;
      clearTimeout(rt);
      rt = setTimeout(layout, 200);
    });
    ro.observe(wrap);

    document.fonts
      .load(`200px ${fam()}`)
      .catch(() => {})
      .finally(() => document.fonts.ready.then(() => layout()));

    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
      clearInterval(boil);
      clearTimeout(rt);
      cancelAnimationFrame(raf);
    };
  }, []);

  // theme change: redraw once the new [data-theme] colours apply
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = requestAnimationFrame(() => layoutRef.current());
    return () => cancelAnimationFrame(id);
  }, [theme]);

  return (
    <div ref={wrapRef} className={s.namewrap}>
      <canvas ref={cvRef} role="img" aria-label="Mokshad, written in big hand-drawn chalk letters with doodles around them" />
      <svg ref={svgRef} className={s.doodles} aria-hidden="true" />
    </div>
  );
}
