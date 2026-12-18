"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { useSite } from "@/components/SiteProvider";
import { Magnetic } from "@/components/Magnetic";
import { scrollToTarget } from "@/lib/lenis";
import { asciiMono } from "@/components/ascii/fonts";
import { glyphColors } from "@/components/ascii/colors";
import { hash, noise, TAU } from "@/components/ascii/shapes";
import { ring, RING_BAND } from "@/components/ascii/ring-link";

/**
 * The landing: a sparse field of twinkling ASCII characters that clears outward from the centre as you scroll,
 * while "Hello, I'm Mokshad." rises in, then the links. An ASCII ring with three comets circles the group, and
 * the mouse paints a fading trail. Ported from references/ascii-landing-prototype.html, same numbers.
 *
 * The section is 230svh with a sticky screen; progress is read from its rect every frame (works with Lenis).
 * Reduced motion and recruiter mode: one still frame (no twinkle, comets or trail) and the copy shown at once.
 */

const RAMP = " .:-+x*#%@";
const DARK = ["#7C7C7C", "#C9C9C9", "#FFFFFF"];
const COMETS = [
  { s: 0.42, o: 0 },
  { s: -0.3, o: 2.1 },
  { s: 0.24, o: 4.2 },
];

const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const links = [
  {
    label: "GitHub",
    href: "https://github.com/mokshad25",
    external: true,
    icon: (
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mokshad-kanaujia/",
    external: true,
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
      </>
    ),
  },
  {
    label: "Email Mokshad (mokshadkanaujia@gmail.com)",
    href: "mailto:mokshadkanaujia@gmail.com",
    external: false,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
  },
];

export function AsciiHero() {
  const { motionOff } = useSite();
  const heroRef = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const grpRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLHeadingElement>(null);
  const actRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const cv = cvRef.current!, ctx = cv.getContext("2d")!;
    const hero = heroRef.current!, grp = grpRef.current!, line = lineRef.current!, act = actRef.current!, hint = hintRef.current!;
    const root = document.documentElement;
    const still = motionOff;
    const monoFam = asciiMono.style.fontFamily;

    let W = 0, H = 0, DPR = 1, CW = 8, CH = 12.8, cols = 0, rows = 0;
    let trail = new Float32Array(0);
    let atlas: Record<string, HTMLCanvasElement>[] = [];
    let mx = -1, my = -1, lx = -1, ly = -1;
    let last = performance.now() / 1000;
    const t0 = last;
    let raf = 0, alive = true, ready = false, onScreen = true, running = false;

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
      mx = e.clientX;
      my = e.clientY;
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
      const p = still ? 1 : sm(0, 1, -hr.top / (H * 0.6));
      const layer = Math.max(0, Math.min(1, hr.bottom / (H * 0.9)));
      const tp = sm(0.35, 0.8, p);
      if (!still) {
        line.style.opacity = String(tp);
        line.style.transform = `translateY(${(1 - tp) * 24}px)`;
        const ap = sm(0.55, 0.95, p);
        act.style.opacity = String(ap);
        act.style.transform = `translateY(${(1 - ap) * 24}px)`;
        hint.style.opacity = String(1 - sm(0, 0.15, p));
      }
      const g = grp.getBoundingClientRect();
      const gx = g.left + g.width / 2, gy = g.top + g.height / 2;
      const rx = g.width / 2 + Math.min(150, W * 0.11), ry = g.height / 2 + Math.min(120, H * 0.13), avgR = (rx + ry) / 2;
      const sx = W / 2, sy = H / 2;
      const ringOn = sm(0.3, 0.85, p), staticOn = 1 - sm(0.55, 1, p), hole = p * 1.6;
      const tick = Math.floor(t * (still ? 0 : 12)), slow = Math.floor(t * 1.5);
      const decay = Math.exp(-dt * 1.8);
      const claim = still ? 0 : ring.claim;
      const ringVis = ringOn * (1 - claim);

      ring.live = layer > 0.01 && ringOn > 0.01;
      ring.gx = gx;
      ring.gy = gy;
      ring.rx = rx;
      ring.ry = ry;
      ring.on = ringOn * layer;
      ring.t = performance.now() / 1000;

      ctx.clearRect(0, 0, cv.width, cv.height);
      if (layer <= 0.01) {
        for (let i = 0; i < trail.length; i++) trail[i] *= decay;
        return;
      }
      const cwP = CW * DPR, chP = CH * DPR;
      for (let r = 0; r < rows; r++) {
        const cy = (r + 0.5) * CH;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c, cx = (c + 0.5) * CW;
          trail[i] *= decay;
          let lvl = 0, src = 0, sa = 0;
          if (staticOn > 0.01) {
            const e = Math.hypot((cx - sx) / (W * 0.5), (cy - sy) / (H * 0.5));
            let v = 0.5 + 0.5 * noise(cx * 0.012 + t * 0.35, cy * 0.02 - t * 0.3);
            v *= sm(hole - 0.12, hole + 0.12, e) * staticOn;
            if (v > 0.05 && hash(c * 1.37, r * 2.71) > 0.88) {
              const tw = still ? 0.6 : Math.pow(0.5 + 0.5 * Math.sin(t * (0.4 + 0.8 * hash(c, r * 1.7)) + hash(c * 3.1, r) * TAU), 2);
              const s = v * tw;
              if (s > 0.02) {
                lvl = 0.1;
                src = 1;
                sa = s;
              }
            }
          }
          if (ringVis > 0.01) {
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
              const s = Math.min(1, v) * f * ringVis;
              if (s > lvl) {
                lvl = s;
                src = 2;
              }
            }
          }
          const tv = trail[i];
          if (tv > 0.04) {
            let s = tv * 0.95;
            if (cx > g.left - 20 && cx < g.right + 20 && cy > g.top - 20 && cy < g.bottom + 20 && tp > 0.2) s *= 0.3;
            if (s > lvl) {
              lvl = s;
              src = 3;
            }
          }
          if (lvl < 0.08) continue;
          if (src === 1) {
            ctx.globalAlpha = layer * 0.45 * sa;
            ctx.drawImage(atlas[1][".:+*"[Math.floor(hash(c * 5.3, r * 1.1) * 4)]], c * cwP, r * chP);
            continue;
          }
          const jit = src === 2 ? (hash(c + slow * 17.31, r) - 0.5) * 0.2 : (hash(c + tick * 3.7, r + tick) - 0.5) * 0.35;
          const L = Math.max(0, Math.min(0.999, lvl + jit));
          const ch = RAMP[Math.floor(L * RAMP.length)];
          if (ch === " ") continue;
          ctx.globalAlpha = layer * (0.55 + 0.45 * L);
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
    // Still mode has no loop: one frame now, and again whenever something it depends on changes.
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

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => {
        size();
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

    if (still) {
      line.style.opacity = act.style.opacity = "";
      line.style.transform = act.style.transform = "";
    }

    const fonts = document.fonts.load(`600 12px ${monoFam}`);
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (!alive) return;
      size();
      ready = true;
      if (still) redraw();
      else start();
    });

    return () => {
      alive = false;
      stop();
      ring.live = false;
      clearTimeout(rt);
      io.disconnect();
      themeObs.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("scroll", redraw);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [motionOff]);

  const goWork = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToTarget("#projects");
  };

  return (
    <section ref={heroRef} id="hero" aria-labelledby="hero-title" className="ascii-hero relative bg-[var(--bg)]">
      <canvas ref={cvRef} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-0" />
      <div className="ascii-hero-stick sticky top-0 z-[1] grid h-svh place-items-center px-[max(5vw,16px)]">
        <div ref={grpRef} className="max-w-[min(1000px,100%)] text-center">
          <h1
            ref={lineRef}
            id="hero-title"
            className="ascii-hero-in display mx-auto m-0 max-w-[12em] text-[clamp(44px,7vw,104px)] leading-[1.02] text-[var(--text)] text-balance"
          >
            Hello, I&rsquo;m Mokshad.
          </h1>
          <div ref={actRef} className="ascii-hero-in mt-10 flex flex-col items-center gap-[22px]">
            <ul className="m-0 flex list-none gap-[10px] p-0">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-label={l.label}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="grid h-11 w-11 place-items-center rounded-full text-[var(--text-muted)] transition-colors duration-[var(--dur-short)] hover:text-[var(--text)] focus-visible:text-[var(--text)]"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      {l.icon}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <Magnetic>
              <a href="#projects" onClick={goWork} className="key key--outline">
                <span data-magnetic-inner className="inline-flex items-center gap-[10px]">
                  View my work <span aria-hidden="true">&rarr;</span>
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
        <p ref={hintRef} aria-hidden="true" className="ascii-hero-hint absolute inset-x-0 bottom-[28px] m-0 text-center text-[14px] text-[var(--text-muted)]">
          Scroll
        </p>
      </div>
      <style>{`
        .ascii-hero { height: 230svh; }
        .ascii-hero-in { opacity: 0; transform: translateY(24px); }
        html[data-recruiter="on"] .ascii-hero { height: 100svh; }
        html[data-recruiter="on"] .ascii-hero-in { opacity: 1 !important; transform: none !important; }
        html[data-recruiter="on"] .ascii-hero-hint { display: none; }
        @media (prefers-reduced-motion: reduce) {
          .ascii-hero { height: 100svh; }
          .ascii-hero-in { opacity: 1 !important; transform: none !important; }
          .ascii-hero-hint { display: none; }
        }
      `}</style>
    </section>
  );
}

export default AsciiHero;
