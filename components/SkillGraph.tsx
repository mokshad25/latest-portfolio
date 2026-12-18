"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import type { Project, SkillGroup } from "@/content/types";
import { cssVar } from "@/lib/dither";
import { scrollToTarget } from "@/lib/lenis";
import { useSite } from "./SiteProvider";

type N = SimulationNodeDatum & { id: string; label: string; kind: "skill" | "project"; cat?: string; r: number };
type L = { source: N | string; target: N | string };

/** Force-directed skill ↔ project graph on canvas. Hover a skill → its projects light up; click a project → scroll to it. */
export function SkillGraph({ groups, projects }: { groups: SkillGroup[]; projects: Pick<Project, "slug" | "title">[] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [cat, setCat] = useState<string>("All");
  const { motionOff, theme } = useSite();

  const data = useMemo(() => {
    const skills: N[] = [];
    const links: L[] = [];
    const used = new Set<string>();
    groups
      .filter((g) => cat === "All" || g.category === cat)
      .forEach((g) =>
        g.items.forEach((s) => {
          if (!s.projects?.length) return;
          const id = `s:${s.name}`;
          skills.push({ id, label: s.name, kind: "skill", cat: g.category, r: 4 });
          s.projects.forEach((p) => {
            used.add(p);
            links.push({ source: id, target: `p:${p}` });
          });
        })
      );
    const pnodes: N[] = projects.filter((p) => used.has(p.slug)).map((p) => ({ id: `p:${p.slug}`, label: p.title, kind: "project", r: 11 }));
    return { nodes: [...pnodes, ...skills], links };
  }, [groups, projects, cat]);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const colors = { text: cssVar("--text"), muted: cssVar("--text-muted"), faint: cssVar("--text-faint"), line: cssVar("--line"), bg: cssVar("--bg") };
    const mono = cssVar("--font-mono");
    const nodes = data.nodes.map((n) => ({ ...n }));
    const links = data.links.map((l) => ({ ...l }));
    let hover: N | null = null;
    let drag: N | null = null;
    let visible = true;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    };
    size();
    nodes.forEach((n, i) => {
      const a = i * 2.399963, r = 30 + 9 * Math.sqrt(i);
      n.x = W / 2 + Math.cos(a) * r * 1.6;
      n.y = H / 2 + Math.sin(a) * r;
    });

    const sim = forceSimulation<N>(nodes)
      .force("charge", forceManyBody<N>().strength((n) => (n.kind === "project" ? -420 : -110)))
      .force("link", forceLink<N, L & { source: N; target: N }>(links as (L & { source: N; target: N })[]).id((n) => n.id).distance(95).strength(0.35))
      .force("collide", forceCollide<N>().radius((n) => n.r + (n.kind === "project" ? 34 : 14)))
      .force("x", forceX<N>(() => W / 2).strength(0.06))
      .force("y", forceY<N>(() => H / 2).strength(0.14))
      .alphaDecay(motionOff ? 0.2 : 0.02);
    if (motionOff) sim.stop().tick(200);

    const neighbours = (n: N | null) => {
      const s = new Set<string>();
      if (!n) return s;
      s.add(n.id);
      links.forEach((l) => {
        const a = (l.source as N).id, b = (l.target as N).id;
        if (a === n.id) s.add(b);
        if (b === n.id) s.add(a);
      });
      return s;
    };

    const draw = () => {
      // keep everything on canvas
      nodes.forEach((n) => {
        n.x = Math.max(n.r + 4, Math.min(W - n.r - 4, n.x ?? W / 2));
        n.y = Math.max(n.r + 4, Math.min(H - n.r - 14, n.y ?? H / 2));
      });
      const lit = neighbours(hover);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      links.forEach((l) => {
        const a = l.source as N, b = l.target as N;
        const on = hover && lit.has(a.id) && lit.has(b.id);
        ctx.strokeStyle = on ? colors.text : colors.line;
        ctx.globalAlpha = hover && !on ? 0.35 : 1;
        ctx.lineWidth = on ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x!, a.y!);
        ctx.lineTo(b.x!, b.y!);
        ctx.stroke();
      });
      nodes.forEach((n) => {
        const dim = hover && !lit.has(n.id);
        ctx.globalAlpha = dim ? 0.2 : 1;
        ctx.beginPath();
        ctx.arc(n.x!, n.y!, n.r, 0, Math.PI * 2);
        if (n.kind === "project") {
          ctx.fillStyle = colors.bg;
          ctx.fill();
          ctx.strokeStyle = colors.text;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(n.x!, n.y!, 3, 0, Math.PI * 2);
          ctx.fillStyle = colors.text;
          ctx.fill();
        } else {
          ctx.fillStyle = hover === n ? colors.text : colors.muted;
          ctx.fill();
        }
        const showLabel = n.kind === "project" || (hover !== null && lit.has(n.id));
        if (showLabel) {
          ctx.font = `${n.kind === "project" ? 12 : 10.5}px ${mono}, monospace`;
          ctx.fillStyle = n.kind === "project" ? colors.text : colors.faint;
          if (hover && lit.has(n.id)) ctx.fillStyle = colors.text;
          ctx.textAlign = "center";
          ctx.fillText(n.kind === "project" ? n.label.toUpperCase() : n.label, n.x!, n.y! + n.r + (n.kind === "project" ? 16 : 12));
        }
      });
      ctx.globalAlpha = 1;
    };
    sim.on("tick", () => visible && draw());
    draw();

    // gentle drift
    let driftRaf = 0;
    const drift = () => {
      if (visible && !motionOff && sim.alpha() < 0.03) sim.alpha(0.03).restart();
      driftRaf = window.setTimeout(drift, 1800) as unknown as number;
    };
    if (!motionOff) drift();

    const pick = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let best: N | null = null, bd = Infinity;
      nodes.forEach((n) => {
        const d = Math.hypot(n.x! - x, n.y! - y);
        if (d < n.r + 10 && d < bd) {
          best = n;
          bd = d;
        }
      });
      return { node: best as N | null, x, y };
    };
    let downAt = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const { node, x, y } = pick(e);
      if (drag) {
        drag.fx = x;
        drag.fy = y;
        sim.alphaTarget(0.25).restart();
        return;
      }
      if (node !== hover) {
        hover = node;
        canvas.style.cursor = node ? "grab" : "";
        draw();
      }
    };
    const onDown = (e: PointerEvent) => {
      const { node, x, y } = pick(e);
      downAt = { x, y };
      if (!node) return;
      drag = node;
      canvas.setPointerCapture(e.pointerId);
      node.fx = x;
      node.fy = y;
    };
    const onUp = (e: PointerEvent) => {
      const { x, y } = pick(e);
      if (drag) {
        const clicked = Math.hypot(x - downAt.x, y - downAt.y) < 4;
        if (clicked && drag.kind === "project") scrollToTarget(`#project-${drag.id.slice(2)}`);
        drag.fx = null;
        drag.fy = null;
        drag = null;
        sim.alphaTarget(0);
      }
    };
    const onLeave = () => {
      hover = null;
      draw();
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) sim.stop();
      else if (!motionOff) sim.alpha(0.05).restart();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      size();
      sim.alpha(0.3).restart();
      draw();
    });
    ro.observe(canvas);

    return () => {
      sim.stop();
      clearTimeout(driftRaf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [data, motionOff, theme]);

  const cats = ["All", ...groups.filter((g) => g.items.some((i) => i.projects?.length)).map((g) => g.category)];

  return (
    <div className="mt-16 hidden md:block">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <p className="label text-[var(--text-faint)]">Skill graph — hover a skill, drag nodes, click a project</p>
        <div role="group" aria-label="Filter graph by category" className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`label border px-2.5 py-1.5 transition-colors ${
                cat === c ? "border-[var(--text)] bg-[var(--invert-bg)] text-[var(--invert-text)]" : "border-[var(--line)] text-[var(--text-muted)] hover:text-[var(--text)]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <canvas
        ref={cv}
        data-cursor="drag"
        role="img"
        aria-label="Graph linking skills to the projects that use them. The same information is available in the skill cards above."
        className="h-[560px] w-full touch-none border border-[var(--line)]"
      />
    </div>
  );
}
