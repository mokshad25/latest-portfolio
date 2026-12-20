"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { portfolio } from "@/content/portfolio";
import { scrollToTarget } from "@/lib/lenis";
import { useSite } from "@/components/SiteProvider";
import { ringBody, ringMono, ringName } from "./fonts";
import s from "./RingHero.module.css";

/** The résumé the hero's download button serves. Set in content/portfolio.ts (also used by /resume). */
const RESUME_PDF = portfolio.meta.resumeUrl;

const NODES = [
  { a: 0, title: "01 · On-device AI", tags: "SLMs · PyTorch" },
  { a: 2.094, title: "02 · Backend", tags: "FastAPI · Go" },
  { a: 4.189, title: "03 · Security", tags: "RBAC · NetSec" },
];

/* Ring geometry, as in references/ring-hero-prototype.html */
const RAMP = " .:-=+*x#%@";
const TILT = (-15 * Math.PI) / 180;
/** Narrow screens tip the ring further towards the viewer, so the name (on two lines there) fits inside it. */
const TILT_NARROW = (-25 * Math.PI) / 180;
const ROTZ = (-5 * Math.PI) / 180;
const cz = Math.cos(ROTZ), sz = Math.sin(ROTZ);
const LIGHT = (() => {
  const l = [-0.3, -0.8, 0.5], n = Math.hypot(...l);
  return l.map((v) => v / n);
})();
const NTH = 1100;
const NPH = 22;
const cph = Array.from({ length: NPH }, (_, j) => Math.cos((2 * Math.PI * j) / NPH));
const sph = Array.from({ length: NPH }, (_, j) => Math.sin((2 * Math.PI * j) / NPH));

type Box = { left: number; top: number; right: number; bottom: number };
const hits = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/**
 * The landing: MOKSHAD KANAUJIA inside a tilted ASCII torus that turns slowly, drawn as two <pre> layers so
 * the near half of the ring passes in front of the name. Three skill nodes ride the ring; the two CTAs are
 * docked at its front. Reduced motion and recruiter mode get one still frame. The loop sleeps off-screen.
 */
export function RingHero() {
  const { motionOff } = useSite();
  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLPreElement>(null);
  const frontRef = useRef<HTMLPreElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const still = motionOff;
    const hero = heroRef.current!, back = backRef.current!, front = frontRef.current!, dock = dockRef.current!;
    const name = nameRef.current!, sub = subRef.current!;
    const nodes = nodeRefs.current.filter((n): n is HTMLDivElement => !!n);
    const labels = nodes.map((n) => n.querySelector("span")!);
    const root = document.documentElement;
    const iris = hero.closest<HTMLElement>("[data-iris]");
    const measure = document.createElement("canvas").getContext("2d")!;

    let W = 0, H = 0, CW = 6.62, LH = 13, cols = 0, rows = 0;
    let cx = 0, cy = 0, R = 0, r = 0;
    let B = new Float32Array(0), Z = new Float32Array(0), stars = new Uint8Array(0);
    let narrow = false, tilt = TILT, ct = Math.cos(TILT), st = Math.sin(TILT);
    let off = 0, last = performance.now();
    let raf = 0, running = false, onScreen = true, alive = true;

    /* ───────── Size: grid, ring radius, stars, dock position ───────── */
    const size = () => {
      W = hero.clientWidth;
      H = hero.clientHeight;
      narrow = W < 768;
      tilt = narrow ? TILT_NARROW : TILT;
      ct = Math.cos(tilt);
      st = Math.sin(tilt);
      const cs = getComputedStyle(back);
      const fs = parseFloat(cs.fontSize) || 11;
      measure.font = `${fs}px ${cs.fontFamily}`;
      // one cell per character: the mono face's real advance, not a guess
      CW = measure.measureText("M".repeat(20)).width / 20 || 6.62;
      LH = parseFloat(cs.lineHeight) || 13;
      cols = Math.ceil(W / CW) + 1;
      rows = Math.ceil(H / LH) + 1;
      cx = W / 2;
      cy = H * 0.505;
      R = Math.min(W * 0.46, H);
      r = R * 0.04;
      B = new Float32Array(cols * rows);
      Z = new Float32Array(cols * rows);
      stars = new Uint8Array(cols * rows);
      for (let i = 0; i < stars.length; i++) stars[i] = Math.random() < 0.0035 ? 1 + Math.floor(Math.random() * 3) : 0;
      dock.style.top = `${cy + R * Math.sin(-tilt)}px`;
      if (!narrow) for (const n of nodes) n.removeAttribute("data-clash");
    };

    // a point on the ring's centreline → screen x, y and depth
    const project = (th: number, rad: number) => {
      const x = rad * Math.cos(th), z = rad * Math.sin(th);
      const y2 = -z * st, z2 = z * ct;
      return [cx + x * cz - y2 * sz, cy + x * sz + y2 * cz, z2] as const;
    };

    /* ───────── One frame ───────── */
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!still) off += dt * 0.12;
      B.fill(0);
      Z.fill(-1e9);
      for (let i = 0; i < NTH; i++) {
        const th = (2 * Math.PI * i) / NTH, cth = Math.cos(th), sth = Math.sin(th);
        const band = 0.5 + 0.5 * Math.sin((th + off) * 46);
        for (let j = 0; j < NPH; j++) {
          const rr = R + r * cph[j], x = rr * cth, z = rr * sth, y = r * sph[j];
          const nx = cph[j] * cth, ny = sph[j], nz = cph[j] * sth;
          const y2 = y * ct - z * st, z2 = y * st + z * ct, ny2 = ny * ct - nz * st, nz2 = ny * st + nz * ct;
          if (nz2 < 0) continue;
          const X = cx + x * cz - y2 * sz, Y = cy + x * sz + y2 * cz, nX = nx * cz - ny2 * sz, nY = nx * sz + ny2 * cz;
          const c = (X / CW) | 0, ro = (Y / LH) | 0;
          if (c < 0 || c >= cols || ro < 0 || ro >= rows) continue;
          const k = ro * cols + c;
          if (z2 <= Z[k]) continue;
          Z[k] = z2;
          const d = Math.max(0, nX * LIGHT[0] + nY * LIGHT[1] + nz2 * LIGHT[2]), depth = (z2 / R + 1) / 2;
          B[k] = (0.15 + 0.85 * d) * (0.35 + 0.65 * depth) * (0.72 + 0.28 * band);
        }
      }
      // back layer: far half + stars as plain text; front layer: near half as <b> runs (they mask the name)
      let bs = "", fsOut = "";
      for (let ro = 0; ro < rows; ro++) {
        let bl = "", fl = "", run = "";
        for (let c = 0; c < cols; c++) {
          const k = ro * cols + c, v = B[k];
          if (v > 0) {
            let q = v + (Math.random() - 0.5) * 0.12;
            q = q < 0 ? 0 : q > 0.999 ? 0.999 : q;
            const ch = RAMP[(q * RAMP.length) | 0];
            if (Z[k] > 0) {
              run += ch;
              bl += " ";
            } else {
              if (run) {
                fl += `<b>${run}</b>`;
                run = "";
              }
              fl += " ";
              bl += ch;
            }
          } else {
            if (run) {
              fl += `<b>${run}</b>`;
              run = "";
            }
            fl += " ";
            bl += stars[k] ? (Math.random() < 0.02 ? " " : ".·+"[stars[k] - 1]) : " ";
          }
        }
        if (run) fl += `<b>${run}</b>`;
        bs += bl + "\n";
        fsOut += fl + "\n";
      }
      back.textContent = bs;
      // the string holds only ramp characters, spaces and <b> tags
      front.innerHTML = fsOut;

      nodes.forEach((n, i) => {
        const a = NODES[i].a + off * 0.55 + 1.2;
        const [x, y, z] = project(a, R);
        const f = (z / R + 1) / 2;
        n.style.transform = `translate(${x}px,${y}px) scale(${0.75 + 0.25 * f})`;
        n.style.opacity = String(z < 0 ? 0.18 + 0.3 * f : 0.55 + 0.45 * f);
        n.toggleAttribute("data-behind", z < 0);
      });
      if (narrow) clashCheck();
    };

    // narrow screens: hide a node's label where it runs into the dock, the name, the sub line or a nearer label
    const clashCheck = () => {
      const fixed = [dock, name, sub].map((el) => el.getBoundingClientRect());
      const order = nodes.map((n, i) => i).sort((a, b) => Number(nodes[a].hasAttribute("data-behind")) - Number(nodes[b].hasAttribute("data-behind")));
      const shown: Box[] = [];
      for (const i of order) {
        const b = labels[i].getBoundingClientRect();
        const clash = fixed.some((f) => hits(b, f)) || shown.some((o) => hits(b, o));
        nodes[i].toggleAttribute("data-clash", clash);
        if (!clash) shown.push(b);
      }
    };

    /* ───────── Loop: runs only on screen, with the tab visible, and with motion allowed ───────── */
    const loop = (now: number) => {
      if (!alive || !running) return;
      frame(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still || running || !onScreen || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    io.observe(hero);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(() => {
      size();
      if (!running) frame(performance.now());
    });
    ro.observe(hero);

    /* ───────── The header shows once the hero is half scrolled away ───────── */
    const run = iris?.querySelector<HTMLElement>(".iris-run");
    const dockHeader = () => {
      const top = (iris ?? hero).getBoundingClientRect().top + (run?.offsetHeight ?? 0);
      root.toggleAttribute("data-hero-docked", top < -innerHeight * 0.4);
    };
    addEventListener("scroll", dockHeader, { passive: true });
    addEventListener("resize", dockHeader);
    dockHeader();

    size();
    frame(performance.now());
    start();
    // the cell width depends on the mono face: measure again once it has loaded
    document.fonts.ready.then(() => {
      if (!alive) return;
      size();
      if (!running) frame(performance.now());
    });

    return () => {
      alive = false;
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("scroll", dockHeader);
      removeEventListener("resize", dockHeader);
      root.removeAttribute("data-hero-docked");
    };
  }, [motionOff]);

  const onContact = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    scrollToTarget("#contact");
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      data-ring-hero
      aria-labelledby="hero-title"
      className={`${s.hero} ${ringName.variable} ${ringMono.variable} ${ringBody.variable}`}
    >
      <pre ref={backRef} aria-hidden="true" className={`${s.layer} ${s.back}`} />
      <div aria-hidden="true" className={s.glow} />
      <h1 ref={nameRef} id="hero-title" className={s.name} data-trail-dim>
        {portfolio.meta.name}
      </h1>
      <pre ref={frontRef} aria-hidden="true" className={`${s.layer} ${s.front}`} />
      <p ref={subRef} className={`${s.sub} ${s.mono}`}>
        Builds on-device AI &nbsp;—&nbsp; and the backend that ships it
      </p>
      {NODES.map((n, i) => (
        <div
          key={n.title}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          aria-hidden="true"
          className={s.node}
        >
          <i />
          <span>
            {n.title}
            <em>{n.tags}</em>
          </span>
        </div>
      ))}
      <nav ref={dockRef} aria-label="Get started" className={s.dock}>
        <a className={`${s.btn} ${s.primary}`} href={RESUME_PDF} download>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          Download résumé <small>PDF</small>
        </a>
        <a className={`${s.btn} ${s.secondary}`} href="#contact" onClick={onContact}>
          Get in touch
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </nav>
      <div className={s.top}>
        <div>AI engineer</div>
        <div>Chennai, India</div>
        <div className={s.live}>Open to internships</div>
      </div>
      <div aria-hidden="true" className={`${s.rule} ${s.ruleTop}`} />
      <div aria-hidden="true" className={`${s.rule} ${s.ruleBot}`} />
      <div aria-hidden="true" className={`${s.bot} ${s.mono}`}>
        <div>(00) — Index</div>
        <div>SCROLL ↓</div>
        <div>Portfolio — 2026</div>
      </div>
      <div aria-hidden="true" className={`${s.mark} ${s.markTL}`} />
      <div aria-hidden="true" className={`${s.mark} ${s.markTR}`} />
      <div aria-hidden="true" className={`${s.mark} ${s.markBL}`} />
      <div aria-hidden="true" className={`${s.mark} ${s.markBR}`} />
    </section>
  );
}

export default RingHero;
