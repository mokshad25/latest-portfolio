"use client";

/**
 * ProjectsZoom: a full-screen, scroll-driven "portfolio zoom".
 * The section is several screens tall with a sticky viewport inside. Scroll progress drives the camera:
 * tiles fly in → the camera dives into each main project in turn → pulls out to a wall that runs off the
 * edges of the screen, with every project whole and named and the decoration faded back.
 * Nothing plays on its own: scroll down to move forward, scroll up to rewind.
 */
import { useEffect, useMemo, useRef, useState } from "react";

export type ZoomProject = { slug: string; name: string; cover: string; href?: string; darkInk?: boolean };

type Tile = { id: string; cover: string; project?: ZoomProject; x: number; y: number; d: number };

/** Decorative fillers for the grid cells that don't hold a project. */
const FILLERS = ["drops", "dunes", "fabric", "interior", "moss", "window"].map((k) => `/media/zoom/${k}.jpg`);

/**
 * Where projects sit on the wall (column, row): the main tour, then the rest. Odd columns hang half a row lower.
 * Wide screens end on three columns of projects, upright ones on two. Every other cell is decoration.
 * `cy` is the row height (the gap under a tile holds its name); `top` and `bottom` bound the projects.
 */
const WIDE = {
  main: [[2, 2], [2, 3], [3, 2]],
  rest: [[3, 1], [1, 3], [1, 2], [3, 3], [1, 1]],
  cy: 1100, x: 0, top: -1000, bottom: 2230,
};
const TALL = {
  main: [[2, 1], [3, 1], [2, 2]],
  rest: [[3, 3], [2, 3], [3, 2], [2, 4], [3, 4]],
  cy: 1200, x: 780, top: -1650, bottom: 3600,
};
type Layout = typeof WIDE;
/** Two spare columns, so very wide screens are filled too. */
const COLS = [-1, 0, 1, 2, 3, 4, 5];

const VW = 1440;                    // stage width in design units; height follows the viewport
const TW = 1440, TH = 900;          // tile size in world units
const GRID_S = 0.3;                 // 3-column view
const CX = 1560;                    // column width, gap included

/** Screen pixels kept free under the wall for its title on upright screens. */
const FOOT = 104;

/** Scroll length of each step, in screens. */
const FLY = 1, TRAVEL = 0.6, ZOOM_IN = 1, HOLD = 1.2, ZOOM_OUT = 0.8, PULL = 1.2, END = 0.8;

const pos = (c: number, r: number, cy: number) => ({ x: (c - 2) * CX, y: (r - 2) * cy + (c % 2 ? cy / 2 : 0) });
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function buildTiles(main: ZoomProject[], rest: ZoomProject[], layout: Layout): Tile[] {
  const cells = new Map<string, ZoomProject>();
  main.forEach((p, i) => cells.set(layout.main[i].join(), p));
  rest.slice(0, layout.rest.length).forEach((p, i) => cells.set(layout.rest[i].join(), p));
  const tiles: Tile[] = [];
  let f = 0;
  for (let r = 0; r < 5; r++)
    for (const c of COLS) {
      const project = cells.get(`${c},${r}`);
      const { x, y } = pos(c, r, layout.cy);
      tiles.push({ id: `${c}-${r}`, project, cover: project?.cover ?? FILLERS[f++ % FILLERS.length], x, y, d: clamp(Math.hypot(x, y) / 4500) });
    }
  return tiles;
}

type Key = { t: number; x: number; y: number; s: number };
type Hold = { from: number; to: number; idx: number };

/** Camera keyframes along the scroll, plus the windows where each main project's title shows. */
function timeline(tour: Tile[], full: { x: number; y: number; s: number }, cover: number) {
  const keys: Key[] = [{ t: 0, x: tour[0].x, y: tour[0].y, s: 0.2 }];
  const holds: Hold[] = [];
  let t = FLY;
  keys.push({ t, x: tour[0].x, y: tour[0].y, s: GRID_S });
  tour.forEach((m, i) => {
    if (i > 0) keys.push({ t: (t += TRAVEL), x: m.x, y: m.y, s: GRID_S });
    keys.push({ t: (t += ZOOM_IN), x: m.x, y: m.y, s: cover });
    holds.push({ from: t, to: t + HOLD, idx: i });
    keys.push({ t: (t += HOLD), x: m.x, y: m.y, s: cover });
    if (i < tour.length - 1) keys.push({ t: (t += ZOOM_OUT), x: m.x, y: m.y, s: GRID_S });
  });
  keys.push({ t: (t += PULL), ...full });
  keys.push({ t: (t += END), ...full });
  return { keys, holds, total: t };
}

function camAt(keys: Key[], t: number) {
  let i = 1;
  while (i < keys.length - 1 && keys[i].t < t) i++;
  const a = keys[i - 1], b = keys[i];
  const k = ease(clamp((t - a.t) / Math.max(1e-6, b.t - a.t)));
  // scale moves geometrically so zooms feel even
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: a.s * Math.pow(b.s / a.s, k) };
}

export default function ProjectsZoom({ main, rest }: { main: ZoomProject[]; rest: ZoomProject[] }) {
  const [vp, setVp] = useState({ w: VW, h: 900 });
  const [t, setT] = useState(0);
  const [reduced, setReduced] = useState(false);
  const section = useRef<HTMLElement>(null);

  const fit = vp.w / VW;
  const VH = vp.h / fit; // stage height in design units
  const tall = VH > VW * 1.15;
  const layout = tall ? TALL : WIDE;
  const tiles = useMemo(() => buildTiles(main.slice(0, layout.main.length), rest, layout), [main, rest, layout]);
  const tour = useMemo(() => main.slice(0, layout.main.length).map((p) => tiles.find((t) => t.project === p)!), [tiles, main, layout]);
  // the final wall: every project whole, below the nav and clear of the title
  const full = useMemo(() => {
    const nav = 64 / fit, foot = tall ? FOOT / fit : 0;
    const byHeight = (VH - nav - foot - 40) / (layout.bottom - layout.top);
    const s = Math.min(byHeight, tall ? 0.44 : 0.206);
    return { x: layout.x, y: (layout.top + layout.bottom) / 2 - (nav - foot) / 2 / s, s };
  }, [VH, fit, tall, layout]);
  // a zoomed-in project fills the whole screen, whatever its shape
  const cover = Math.max(VW / TW, VH / TH);
  const { keys, holds, total } = useMemo(() => timeline(tour, full, cover), [tour, full, cover]);

  // Track the viewport size and reduced-motion preference.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    const motion = () => setReduced(mq.matches);
    size(); motion();
    window.addEventListener("resize", size);
    mq.addEventListener("change", motion);
    return () => { window.removeEventListener("resize", size); mq.removeEventListener("change", motion); };
  }, []);

  // Map scroll position through the section to timeline time.
  useEffect(() => {
    const el = section.current; if (!el || reduced) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      setT(p * total);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [total, reduced]);

  const now = reduced ? total : t;
  const cam = camAt(keys, now);
  const fly = reduced ? 1 : clamp(now / FLY);

  // Title for the main project in view: fades in as the zoom lands, out as it leaves.
  const FADE = 0.35;
  const hold = holds.find((h) => now > h.from - FADE && now < h.to + FADE);
  const heroOp = hold ? clamp(Math.min((now - (hold.from - FADE)) / FADE, (hold.to + FADE - now) / FADE)) : 0;
  const heroProject = hold ? tour[hold.idx].project! : undefined;
  const dark = !!heroProject?.darkInk;
  const ink = dark ? "#161616" : "#f4f4f4";

  const gridOp = clamp((now - (total - END - PULL * 0.4)) / (PULL * 0.4));
  const gridLive = gridOp > 0.9;
  // decoration loses its colour as the wall settles
  const fade = gridOp > 0 ? `grayscale(${gridOp}) opacity(${1 - 0.72 * gridOp})` : undefined;
  const nameSize = tall ? Math.min(135, 14 / (fit * full.s)) : Math.min(118, 16 / (fit * full.s));

  // Scroll length: one sticky screen plus the timeline, measured in screens.
  const height = reduced ? "100svh" : `calc(${(total * 0.75 + 1).toFixed(2)} * 100svh)`;

  return (
    <section ref={section} id="projects" aria-label="Work" style={{ position: "relative", height }}>
      <div style={{ position: "sticky", top: 0, height: "100svh", overflow: "hidden", background: "#000" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, transform: `scale(${fit})`, transformOrigin: "0 0",
          fontFamily: "var(--font-display), system-ui, sans-serif", color: "#f2f2f2" }}>

          {/* World / camera */}
          <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0",
            transform: `translate(${VW / 2}px, ${VH / 2}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>
            {tiles.map((tile) => {
              const e = ease(clamp((fly - tile.d * 0.45) / 0.55));
              const p = tile.project;
              // eslint-disable-next-line @next/next/no-img-element -- raw <img> inside a scaled transform stage
              const img = <img src={tile.cover} alt="" draggable={false} loading="eager"
                style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", filter: p ? undefined : fade }} />;
              return (
                <div key={tile.id} style={{ position: "absolute", left: tile.x - TW / 2, top: tile.y - TH / 2, width: TW, height: TH,
                  transform: `translate(${Math.round(tile.x * 0.7 * (1 - e))}px, ${Math.round((tile.y * 0.7 + 600) * (1 - e))}px) scale(${0.55 + 0.45 * e})`,
                  opacity: e }}>
                  {p?.href
                    ? <a href={p.href} aria-label={`${p.name} case study`} tabIndex={gridLive ? 0 : -1} className="pz-tile"
                        style={{ pointerEvents: gridLive ? "auto" : "none" }}>
                        {img}
                        <span className="pz-name" style={{ fontSize: nameSize, opacity: gridOp }}>{p.name}</span>
                      </a>
                    : <div className="pz-tile">{img}</div>}
                </div>
              );
            })}
          </div>

          {/* Main project title. Light covers are full screenshots, so theirs sits low, clear of the page content. */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: heroOp,
            color: ink, textShadow: dark ? "none" : "0 1px 18px rgba(0,0,0,.45)" }}>
            <div aria-hidden hidden={dark} style={{ position: "absolute", left: 196, top: VH / 2, transform: "translate(-50%,-50%)", fontSize: 26 }}>+</div>
            <div aria-hidden hidden={dark} style={{ position: "absolute", right: 196, top: VH / 2, transform: "translate(50%,-50%)", fontSize: 26 }}>+</div>
            <h3 style={{ position: "absolute", left: 0, right: 0, top: dark ? VH * 0.87 : VH / 2, transform: "translateY(-50%)", margin: 0, color: "inherit", textAlign: "center",
              fontSize: Math.max(56, 32 / fit), fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
              {heroProject?.href
                ? <a href={heroProject.href} style={{ color: "inherit", pointerEvents: heroOp > 0.5 ? "auto" : "none" }}>{heroProject.name}</a>
                : heroProject?.name}
            </h3>
            <div style={{ position: "absolute", bottom: 34, left: 0, right: 0, textAlign: "center", fontFamily: "var(--font-mono), monospace", fontSize: Math.max(13, 13 / fit) }}>
              {hold ? `${hold.idx + 1} / ${tour.length}` : ""}
            </div>
          </div>

          {/* Grid footer, on a soft shadow so it reads over the wall */}
          <div aria-hidden style={{ position: "absolute", left: 0, bottom: 0, width: tall ? VW : VW / 2 - (CX + TW / 2) * full.s, height: tall ? FOOT / fit : 280, opacity: gridOp, pointerEvents: "none",
            background: tall ? "linear-gradient(to top, #000 45%, transparent)" : "linear-gradient(to top, #000 35%, transparent)" }} />
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 32, opacity: gridOp, pointerEvents: "none" }}>
            <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: Math.max(13, 13 / fit), letterSpacing: "0.08em", color: "#a3a3a3" }}>SELECTED WORK</div>
            <div style={{ margin: "6px 0 0", fontSize: Math.max(36, 28 / fit), fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.05 }}>All projects</div>
          </div>
        </div>
      </div>

      <style>{`
        .pz-tile{display:block;width:100%;height:100%;background:#0d0d0d}
        a.pz-tile{position:relative;color:inherit;text-decoration:none}
        .pz-name{position:absolute;left:0;top:100%;padding-top:.45em;font-family:var(--font-body),system-ui,sans-serif;line-height:1.2;white-space:nowrap}
        a.pz-tile img{transition:filter .4s ease}
        a.pz-tile:hover img{filter:brightness(1.15)}
        a.pz-tile:focus-visible{outline:24px solid #f2f2f2;outline-offset:12px}
      `}</style>
    </section>
  );
}
