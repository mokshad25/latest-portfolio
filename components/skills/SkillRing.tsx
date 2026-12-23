"use client";

import { type CSSProperties, useEffect, useMemo, useRef } from "react";
import type { SkillGroup } from "@/content/types";
import { cssVar } from "@/lib/dither";
import { asciiMono } from "@/components/ascii/fonts";
import { useSite } from "@/components/SiteProvider";
import st from "./SkillRing.module.css";

/**
 * Skills ring: every linked skill on one circle, grouped into category arcs, with Bezier curves
 * running inward to the projects (diamonds on an inner ring) that used them.
 * Ported from references/skills-ring-prototype.html: same maths, values and timings.
 * Colours are the prototype's greys re-expressed as mixes of --text over --bg, so it inverts in light mode.
 */

export const RING_ORDER = ["AI / ML", "Backend", "Data", "Tools", "Security", "Frontend", "Languages"];

const TAU = Math.PI * 2;
const GAP = 1.4;
const RAMP = ".:-+x*#%@";

type Sk = { t: "s"; name: string; full: string; cat: string; links: Pj[]; w: number; ord: number; base: number; size: number; r: number; fa: number; lw: number };
type Pj = { t: "p"; name: string; full: string; i: number; links: Sk[]; base: number; fa: number };
type Ed = { s: Sk; p: Pj; on: number };
type Node = Sk | Pj;
type Cat = { a0: number; a1: number; mid: number; a: number };
type Pt = { x: number; y: number };
type IntroP = { a: number; r: number; edge?: Ed; t: number; sx: number; sy: number; del: number; ch: string };

function buildGraph(groups: SkillGroup[], projects: { slug: string; title: string }[]) {
  const S: Sk[] = [], E: Ed[] = [];
  const P: Pj[] = projects.map((p, i) => ({ t: "p", name: p.title, full: p.title, i, links: [], base: 0, fa: 1 }));
  const bySlug = Object.fromEntries(projects.map((p, i) => [p.slug, P[i]]));
  RING_ORDER.forEach((c) =>
    groups
      .filter((g) => g.category === c)
      .forEach((g) =>
        g.items.forEach((it) => {
          const ps = (it.projects ?? []).map((sl) => bySlug[sl]).filter(Boolean);
          if (!ps.length) return;
          const s: Sk = { t: "s", name: it.short ?? it.name, full: it.name, cat: c, links: [], w: 0, ord: 0, base: 0, size: 15, r: 0, fa: 1, lw: 0 };
          S.push(s);
          ps.forEach((p) => {
            E.push({ s, p, on: 0 });
            s.links.push(p);
            p.links.push(s);
          });
        })
      )
  );
  S.forEach((s) => (s.w = s.links.length));
  // within a category, heaviest in the middle of the arc
  RING_ORDER.forEach((c) => {
    const arr = S.filter((s) => s.cat === c).sort((a, b) => b.w - a.w);
    const out: Sk[] = [];
    arr.forEach((s, i) => (i % 2 ? out.push(s) : out.unshift(s)));
    out.forEach((s, i) => (s.ord = i));
  });
  S.sort((a, b) => RING_ORDER.indexOf(a.cat) - RING_ORDER.indexOf(b.cat) || a.ord - b.ord);
  const cats = RING_ORDER.filter((c) => S.some((s) => s.cat === c));
  const slots = S.length + GAP * cats.length, slot = TAU / slots;
  let acc = GAP / 2;
  const CAT: Record<string, Cat> = {};
  cats.forEach((c) => {
    const ss = S.filter((s) => s.cat === c);
    const a0 = acc * slot;
    ss.forEach((s, i) => (s.base = (acc + i + 0.5) * slot));
    acc += ss.length;
    CAT[c] = { a0, a1: acc * slot, mid: (a0 + acc * slot) / 2, a: 1 };
    acc += GAP;
  });
  const PL = P.filter((p) => p.links.length);
  // project angle = circular mean of its skills, then spread apart
  PL.forEach((p) => {
    let x = 0, y = 0;
    p.links.forEach((s) => {
      x += Math.cos(s.base);
      y += Math.sin(s.base);
    });
    p.base = Math.atan2(y, x);
  });
  const m = (TAU / PL.length) * 0.8;
  for (let it = 0; it < 300; it++)
    PL.forEach((a) =>
      PL.forEach((b) => {
        if (a === b) return;
        let d = b.base - a.base;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < m) {
          const f = (m - Math.abs(d)) * 0.05 * Math.sign(d || 1);
          a.base -= f;
          b.base += f;
        }
      })
    );
  S.forEach((s) => {
    s.size = s.w >= 5 ? 17 : s.w >= 3 ? 16 : 15;
    s.r = 3 + s.w * 1.1;
  });
  return { S, P, PL, E, CAT, cats, slot };
}

type Api = { setMode: (c: string) => void; hoverList: (i: number | null) => void; toggleList: (i: number) => void; replay: () => void };

export function SkillRing({ groups, projects, mode }: { groups: SkillGroup[]; projects: { slug: string; title: string }[]; mode: string }) {
  const { motionOff, theme } = useSite();
  const cvRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const liRefs = useRef<(HTMLLIElement | null)[]>([]);
  const api = useRef<Api | null>(null);
  const modeRef = useRef(mode);
  // ink and background as rgb, re-read on theme change
  const pal = useRef({ ink: [237, 237, 237], bg: [22, 22, 22] });

  const graph = useMemo(() => buildGraph(groups, projects), [groups, projects]);

  useEffect(() => {
    const probe = document.createElement("canvas").getContext("2d")!;
    const rgb = (v: string, fb: number[]) => {
      if (!v) return fb;
      probe.fillStyle = "#000";
      probe.fillStyle = v;
      probe.fillRect(0, 0, 1, 1);
      const d = probe.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    pal.current = { ink: rgb(cssVar("--text"), [237, 237, 237]), bg: rgb(cssVar("--bg"), [22, 22, 22]) };
  }, [theme]);

  useEffect(() => {
    modeRef.current = mode;
    api.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    const cv = cvRef.current!, stage = stageRef.current!;
    const g = cv.getContext("2d")!;
    const RM = motionOff;
    const { S, P, PL, E, CAT, cats, slot } = graph;
    const mono = asciiMono.style.fontFamily;
    const disp = `${cssVar("--font-display") || "ui-sans-serif"}, ui-sans-serif, system-ui, sans-serif`;
    const MF = (px: number, w = 600) => `${w} ${px}px ${mono}, ui-monospace, monospace`;
    const DF = (px: number) => `600 ${px}px ${disp}`;
    // prototype grey v (0..255 on a #161616 page) at alpha a, in the current theme
    const col = (v: number, a: number) => {
      const f = (v - 22) / 233, { ink, bg } = pal.current;
      const c = (k: number) => Math.round(bg[k] + (ink[k] - bg[k]) * f);
      return `rgba(${c(0)},${c(1)},${c(2)},${a})`;
    };
    const bgCol = () => `rgb(${pal.current.bg.join(",")})`;

    S.forEach((s) => (s.fa = 1));
    P.forEach((p) => (p.fa = 1));
    const top = (c: string) => CAT[c] ?? CAT[cats[0]];
    let W = 0, H = 0, CX = 0, CY = 0, R = 120, R0 = 50;
    let rot = -Math.PI / 2 - top(modeRef.current === "All" ? "AI / ML" : modeRef.current).mid, rotT = rot;
    let curMode = modeRef.current;

    const layout = () => {
      const DPR = Math.min(2, devicePixelRatio || 1);
      W = stage.clientWidth;
      H = stage.clientHeight;
      cv.width = W * DPR;
      cv.height = H * DPR;
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      CX = W / 2;
      CY = H / 2;
      let maxL = 0;
      S.forEach((s) => {
        g.font = MF(s.size);
        s.lw = g.measureText(s.name).width;
        maxL = Math.max(maxL, s.lw);
      });
      R = Math.max(120, Math.min(W, H) / 2 - maxL - 30);
      R0 = R * 0.42;
    };
    const pol = (a: number, r: number): Pt => ({ x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r });
    const bez = (e: Ed): Pt[] => {
      const as = e.s.base + rot, ap = e.p.base + rot;
      return [pol(as, R - 8), pol(as, R * 0.62), pol(ap, R0 * 1.55), pol(ap, R0)];
    };
    const bp = (b: Pt[], t: number): Pt => {
      const u = 1 - t;
      return {
        x: u * u * u * b[0].x + 3 * u * u * t * b[1].x + 3 * u * t * t * b[2].x + t * t * t * b[3].x,
        y: u * u * u * b[0].y + 3 * u * u * t * b[1].y + 3 * u * t * t * b[2].y + t * t * t * b[3].y,
      };
    };

    let hover: Node | null = null, hoverL: Pj | null = null, sel: Node | null = null;

    const setMode = (c: string) => {
      curMode = c;
      sel = null;
      const target = -Math.PI / 2 - top(c === "All" ? "AI / ML" : c).mid;
      let d = target - rotT;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      rotT += d;
    };

    // pointer
    const pick = (x: number, y: number): Node | null => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (r > R - 14 && r < R + 20 + 120) {
        let best: Sk | null = null, bd = slot * 0.6;
        S.forEach((s) => {
          let d = a - (s.base + rot);
          d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
          if (d < bd && r < R + 18 + s.lw) {
            bd = d;
            best = s;
          }
        });
        return best;
      }
      let best: Pj | null = null, bd = 14;
      PL.forEach((p) => {
        const q = pol(p.base + rot, R0);
        const d = Math.hypot(x - q.x, y - q.y);
        if (d < bd) {
          bd = d;
          best = p;
        }
      });
      return best;
    };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      hover = pick(e.clientX - r.left, e.clientY - r.top);
      cv.style.cursor = hover ? "pointer" : "default";
    };
    const onLeave = () => {
      hover = null;
      cv.style.cursor = "default";
    };
    const onClick = () => {
      sel = hover ? (sel === hover ? null : hover) : null;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") sel = null;
    };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("click", onClick);
    addEventListener("keydown", onKey);

    // intro
    let intro: { P: IntroP[]; t0: number } | null = null, started = false;
    const startIntro = () => {
      if (RM) {
        intro = null;
        return;
      }
      const Pp: Omit<IntroP, "sx" | "sy" | "del" | "ch">[] = [];
      S.forEach((s) => {
        const a = s.base + rotT;
        for (let i = 0; i < 4; i++) Pp.push({ a, r: R + 14 + i * ((s.lw - 8) / 3), t: 0 });
        Pp.push({ a, r: R, t: 0 });
        Pp.push({ a, r: R, t: 0 });
      });
      cats.forEach((c) => {
        const C = CAT[c];
        for (let a = C.a0; a < C.a1; a += slot * 0.5) Pp.push({ a: a + rotT, r: R - 16, t: 0 });
      });
      PL.forEach((p) => {
        for (let i = 0; i < 3; i++) Pp.push({ a: p.base + rotT, r: R0, t: 0 });
      });
      for (let i = 0; i < 120 && E.length; i++) Pp.push({ a: 0, r: 0, edge: E[i % E.length], t: 0.15 + 0.7 * ((i * 0.618) % 1) });
      intro = {
        P: Pp.map((p) => ({
          ...p,
          sx: W * (0.1 + 0.8 * Math.random()),
          sy: -H * 0.2 + H * 0.3 * Math.random(),
          del: Math.random() * 0.5,
          ch: RAMP[(Math.random() * RAMP.length) | 0],
        })),
        t0: performance.now(),
      };
    };
    const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // render
    const pulses: { e: Ed; t: number; d: number }[] = [];
    let pT = 0, last = performance.now(), focusPrev: string | undefined, raf = 0, onScreen = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = 1 - Math.exp(-dt * 6);
      rot += (rotT - rot) * (RM ? 1 : 1 - Math.exp(-dt * 3.2));
      g.clearRect(0, 0, W, H);
      let gA = started || RM ? 1 : 0, iT = 9, edgeP = 1;
      if (intro) {
        iT = (now - intro.t0) / 1000;
        gA = Math.max(0, Math.min(1, (iT - 1.4) / 0.5));
        edgeP = Math.max(0, Math.min(1, (iT - 1.6) / 1.1));
        if (iT > 2.9) intro = null;
      }
      const focus: Node | null = hover || hoverL || sel;
      const inCat = (s: Sk) => curMode === "All" || s.cat === curMode;
      let fS: Set<Sk> | null = null, fP: Set<Pj> | null = null;
      if (focus) {
        if (focus.t === "s") {
          fS = new Set([focus]);
          fP = new Set(focus.links);
        } else {
          fP = new Set([focus]);
          fS = new Set(focus.links);
        }
      }
      S.forEach((s) => {
        const tgt = focus
          ? fS!.has(s)
            ? 1
            : focus.t === "s" && [...fP!].some((p) => p.links.includes(s))
              ? 0.55
              : 0.22
          : inCat(s)
            ? 1
            : 0.28;
        s.fa += (tgt - s.fa) * k;
      });
      P.forEach((p) => {
        const tgt = focus ? (fP!.has(p) ? 1 : 0.25) : curMode === "All" || p.links.some(inCat) ? 1 : 0.28;
        p.fa += (tgt - p.fa) * k;
      });
      const fk = (focus ? focus.name : "") + "|" + curMode;
      if (fk !== focusPrev) {
        focusPrev = fk;
        P.forEach((p) => {
          const li = liRefs.current[p.i];
          if (!li) return;
          const rel = focus ? fP!.has(p) : p.links.some(inCat);
          li.classList.toggle(st.dim, !rel);
          li.classList.toggle(st.on, !!focus && rel);
        });
      }
      // category arcs and curved labels
      cats.forEach((c) => {
        const C = CAT[c];
        const on = focus
          ? focus.t === "s"
            ? focus.cat === c
              ? 1
              : 0.3
            : [...fS!].some((s) => s.cat === c)
              ? 1
              : 0.3
          : curMode === "All" || curMode === c
            ? 1
            : 0.25;
        C.a += (on - C.a) * k;
        g.strokeStyle = col(237, 0.85 * C.a * gA);
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(CX, CY, R - 16, C.a0 + rot + slot * 0.15, C.a1 + rot - slot * 0.15);
        g.stroke();
        [C.a0 + rot + slot * 0.15, C.a1 + rot - slot * 0.15].forEach((a) => {
          const p1 = pol(a, R - 20), p2 = pol(a, R - 12);
          g.beginPath();
          g.moveTo(p1.x, p1.y);
          g.lineTo(p2.x, p2.y);
          g.stroke();
        });
        const txt = c.toUpperCase();
        g.font = MF(14);
        g.fillStyle = col(225, C.a * gA);
        g.textAlign = "center";
        g.textBaseline = "middle";
        const rr = R - 36, mid = C.mid + rot, cw = 9.4 / rr;
        const m = Math.atan2(Math.sin(mid), Math.cos(mid));
        const bottom = m > 0;
        [...txt].forEach((ch, i) => {
          const off = (i - (txt.length - 1) / 2) * cw;
          const a = bottom ? mid - off : mid + off;
          const p = pol(a, rr);
          g.save();
          g.translate(p.x, p.y);
          g.rotate(bottom ? a - Math.PI / 2 : a + Math.PI / 2);
          g.fillText(ch, 0, 0);
          g.restore();
        });
      });
      // edges
      E.forEach((e) => {
        const al = Math.min(e.s.fa, e.p.fa);
        const isF = !!focus && (e.s === focus || e.p === focus);
        e.on += ((isF ? 1 : 0) - e.on) * k;
        const b = bez(e);
        const vis = (0.22 + 0.7 * e.on) * al * gA;
        if (vis < 0.005) return;
        g.strokeStyle = col(237, vis);
        g.lineWidth = 1.3 + 0.9 * e.on;
        g.beginPath();
        g.moveTo(b[0].x, b[0].y);
        if (edgeP >= 1) g.bezierCurveTo(b[1].x, b[1].y, b[2].x, b[2].y, b[3].x, b[3].y);
        else
          for (let t = 0.05; t <= edgeP + 1e-6; t += 0.05) {
            const q = bp(b, t);
            g.lineTo(q.x, q.y);
          }
        g.stroke();
      });
      // pulses
      if (!RM && !intro) {
        pT -= dt;
        if (pT <= 0) {
          pT = focus ? 0.1 : 0.22;
          const pool = focus ? E.filter((e) => e.s === focus || e.p === focus) : E.filter((e) => Math.min(e.s.fa, e.p.fa) > 0.5);
          if (pool.length) pulses.push({ e: pool[(Math.random() * pool.length) | 0], t: 0, d: 1 + Math.random() * 0.5 });
        }
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += dt / p.d;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const q = bp(bez(p.e), p.t);
        const al = Math.sin(p.t * Math.PI) * Math.min(p.e.s.fa, p.e.p.fa) * gA;
        g.fillStyle = col(255, al);
        g.beginPath();
        g.arc(q.x, q.y, 2.6, 0, TAU);
        g.fill();
        g.fillStyle = col(255, al * 0.2);
        g.beginPath();
        g.arc(q.x, q.y, 7, 0, TAU);
        g.fill();
      }
      // skills: dots and radial labels
      S.forEach((s) => {
        const a = s.base + rot, al = s.fa * gA;
        if (al < 0.01) return;
        const p = pol(a, R), isF = focus === s || sel === s;
        if (isF) {
          g.strokeStyle = col(255, al * 0.9);
          g.lineWidth = 1.6;
          g.beginPath();
          g.arc(p.x, p.y, s.r + 6, 0, TAU);
          g.stroke();
        }
        g.fillStyle = col(s.w >= 3 ? 255 : 230, al);
        g.beginPath();
        g.arc(p.x, p.y, s.r, 0, TAU);
        g.fill();
        g.save();
        g.translate(CX, CY);
        const right = Math.cos(a) >= 0;
        g.rotate(right ? a : a + Math.PI);
        g.font = MF(s.size, isF ? 700 : 600);
        g.textBaseline = "middle";
        g.textAlign = right ? "left" : "right";
        g.fillStyle = col(isF || s.w >= 3 ? 255 : 215, al);
        g.fillText(s.name, right ? R + 14 : -(R + 14), 0);
        g.restore();
      });
      // project ring and diamonds
      g.strokeStyle = col(237, 0.3 * gA);
      g.lineWidth = 1.2;
      g.setLineDash([2, 5]);
      g.beginPath();
      g.arc(CX, CY, R0, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      PL.forEach((p) => {
        const q = pol(p.base + rot, R0), al = p.fa * gA, isF = focus === p || sel === p;
        g.save();
        g.translate(q.x, q.y);
        g.rotate(Math.PI / 4);
        g.globalAlpha = gA;
        g.fillStyle = bgCol();
        g.fillRect(-6, -6, 12, 12);
        g.globalAlpha = 1;
        g.strokeStyle = col(255, al);
        g.lineWidth = 1.8;
        g.strokeRect(-6, -6, 12, 12);
        if (isF || (focus && fP && fP.has(p))) {
          g.fillStyle = col(255, al);
          g.fillRect(-3, -3, 6, 6);
        }
        g.restore();
      });
      // centre readout
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const cA = gA;
      if (focus) {
        g.fillStyle = col(255, cA);
        const nm = focus.full;
        let fs = 28;
        g.font = DF(fs);
        while (g.measureText(nm).width > R0 * 1.45 && fs > 16) {
          fs--;
          g.font = DF(fs);
        }
        g.fillText(nm, CX, CY + 4);
        g.font = MF(14);
        g.fillStyle = col(200, cA);
        g.fillText(
          focus.t === "s" ? `${focus.cat.toUpperCase()} · ${focus.w} PROJECT${focus.w > 1 ? "S" : ""}` : `${focus.links.length} SKILLS`,
          CX,
          CY + 28
        );
      } else {
        g.font = DF(52);
        g.fillStyle = col(255, cA);
        g.fillText(curMode === "All" ? String(S.length) : String(S.filter(inCat).length), CX, CY + 10);
        g.font = MF(14);
        g.fillStyle = col(200, cA);
        g.fillText(curMode === "All" ? `SKILLS · ${PL.length} PROJECTS` : `${curMode.toUpperCase()} SKILLS`, CX, CY + 36);
      }
      // intro swarm
      if (intro) {
        g.font = MF(14);
        g.textAlign = "center";
        g.textBaseline = "middle";
        const fade = 1 - Math.max(0, Math.min(1, (iT - 1.4) / 0.8));
        const shades = [138, 200, 255];
        intro.P.forEach((p, i) => {
          let tx: number, ty: number;
          if (p.edge) {
            const q = bp(bez(p.edge), p.t);
            tx = q.x;
            ty = q.y;
          } else {
            const q = pol(p.a, p.r);
            tx = q.x;
            ty = q.y;
          }
          const qq = Math.max(0, Math.min(1, (iT - p.del) / 1.0)), e = eio(qq);
          const x = p.sx + (tx - p.sx) * e + (1 - e) * Math.sin(iT * 3 + i) * 20;
          const y = p.sy + (ty - p.sy) * e + (1 - e) * Math.cos(iT * 2.3 + i) * 16;
          if (Math.random() < 0.1) p.ch = RAMP[(Math.random() * RAMP.length) | 0];
          g.fillStyle = col(shades[i % 3], Math.min(1, iT * 3) * fade);
          g.fillText(p.ch, x, y);
        });
      }
      raf = onScreen ? requestAnimationFrame(frame) : 0;
    };
    const run = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // play the intro once, when 35% of the stage is visible; pause drawing off screen
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        if (onScreen) run();
        if (e.isIntersecting && e.intersectionRatio > 0.35 && !started) {
          started = true;
          startIntro();
        }
      },
      { threshold: [0, 0.35, 0.5] }
    );
    let rt = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(rt);
      rt = window.setTimeout(layout, 150);
    });

    api.current = {
      setMode,
      hoverList: (i) => (hoverL = i === null ? null : P[i]),
      toggleList: (i) => (sel = sel === P[i] ? null : P[i]),
      replay: () => {
        started = true;
        startIntro();
      },
    };

    let alive = true;
    document.fonts.load(MF(15)).catch(() => {}).finally(() => {
      if (!alive) return;
      layout();
      io.observe(stage);
      ro.observe(stage);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(rt);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("click", onClick);
      removeEventListener("keydown", onKey);
      api.current = null;
    };
  }, [graph, motionOff]);

  return (
    <div style={{ "--ring-mono": `${asciiMono.style.fontFamily}, ui-monospace, monospace` } as CSSProperties}>
      <div className={st.wrap}>
        <div>
          <div className={st.label}>PROJECTS</div>
          <ul className={st.plist}>
            {graph.P.map((p) => (
              <li
                key={p.i}
                ref={(el) => {
                  liRefs.current[p.i] = el;
                }}
                tabIndex={0}
                onMouseEnter={() => api.current?.hoverList(p.i)}
                onMouseLeave={() => api.current?.hoverList(null)}
                onFocus={() => api.current?.hoverList(p.i)}
                onBlur={() => api.current?.hoverList(null)}
                onClick={() => api.current?.toggleList(p.i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    api.current?.toggleList(p.i);
                  }
                }}
              >
                <span className={st.i}>{String(p.i + 1).padStart(2, "0")}</span>
                <span className={st.n}>{p.name}</span>
                <span className={st.c}>{p.links.length}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={st.stage} ref={stageRef}>
          <canvas ref={cvRef} role="img" aria-label="Ring of skills connected to projects. Use the Grid view for a text list." />
        </div>
      </div>
      <div className={st.foot}>
        <div>Hover a skill or a project to trace the connections. Click to pin.</div>
        {!motionOff && (
          <button type="button" className={st.replay} onClick={() => api.current?.replay()}>
            Replay intro
          </button>
        )}
      </div>
    </div>
  );
}
