"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SkillGroup } from "@/content/types";
import { cssVar } from "@/lib/dither";
import { useSite } from "./SiteProvider";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pour scroll: as the section scrolls in, dots pour down and fill each category card.
 * Fully scroll-scrubbed (deterministic in progress), so it reverses when scrolling up.
 * Each chip shows which projects use the skill (hover / tap) — this is also the mobile fallback for the graph.
 */
export function SkillsPour({ groups, titles, unlinked }: { groups: SkillGroup[]; titles: Record<string, string>; unlinked: string[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);
  const { motionOff, theme } = useSite();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const el = wrap.current, cv = canvas.current;
    if (!el || !cv) return;
    if (motionOff) {
      cards.current.forEach((c) => c && (c.style.opacity = "1"));
      cv.style.display = "none";
      return;
    }
    cv.style.display = "block";
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const CELL = 7;
    let ink = cssVar("--text");
    let progress = 0;

    const size = () => {
      const r = el.getBoundingClientRect();
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      cv.style.width = r.width + "px";
      cv.style.height = r.height + "px";
      ink = cssVar("--text");
      draw();
    };

    const hash = (x: number, y: number) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    const draw = () => {
      const base = el.getBoundingClientRect();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = ink;
      const n = cards.current.length;
      cards.current.forEach((card, i) => {
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x0 = r.left - base.left, y0 = r.top - base.top, w = r.width, h = r.height;
        // staggered fill window per card
        const a = (i / n) * 0.55, b = a + 0.45;
        const lvl = Math.min(1, Math.max(0, (progress - a) / (b - a)));
        const eased = 1 - Math.pow(1 - lvl, 2);
        card.style.opacity = String(0.25 + Math.min(1, lvl * 1.4) * 0.75);
        if (lvl <= 0) return;
        const surface = y0 + h - eased * h;
        const cols = Math.floor(w / CELL), rows = Math.floor(h / CELL);
        // liquid body: sparse ordered dots below a wavy surface
        for (let yy = 0; yy < rows; yy++) {
          for (let xx = 0; xx < cols; xx++) {
            const px = x0 + xx * CELL + CELL / 2, py = y0 + yy * CELL + CELL / 2;
            const wave = Math.sin(xx * 0.35 + progress * 18 + i) * 4 * (1 - eased);
            if (py < surface + wave) continue;
            const depth = (py - surface) / h;
            const density = 0.09 + 0.12 * (1 - depth) * (1 - eased * 0.6);
            if (hash(xx + i * 97, yy) > density) continue;
            ctx.globalAlpha = 0.18 + 0.4 * (1 - depth);
            ctx.fillRect(px - 1, py - 1, 2, 2);
          }
        }
        // the pour: a falling stream of dots from the top of the section into the card
        if (lvl < 1) {
          const sx = x0 + w * (0.3 + 0.4 * hash(i, 3));
          for (let k = 0; k < 40; k++) {
            const t = (k / 40 + progress * 6) % 1;
            const py = t * surface;
            if (py < y0 - 200) continue;
            ctx.globalAlpha = 0.5 * (1 - lvl);
            ctx.fillRect(sx + Math.sin(k * 1.7 + progress * 40) * 3, py, 2, 3);
          }
        }
      });
      ctx.globalAlpha = 1;
    };

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      end: "center 40%",
      scrub: true,
      onUpdate: (s) => {
        progress = s.progress;
        draw();
      },
    });
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => {
      st.kill();
      ro.disconnect();
    };
  }, [motionOff, theme]);

  return (
    <div ref={wrap} className="relative">
      <ul className="relative grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g, gi) => (
          <li key={g.category} ref={(n) => { cards.current[gi] = n; }} className="relative flex min-h-[240px] flex-col bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] p-[var(--space-lg)]">
            <h3 className="mb-[var(--space-md)] text-[length:var(--text-2xl)]">{g.category}</h3>
            <ul className="flex flex-wrap gap-2">
              {g.items.map((s) => {
                const key = `${g.category}:${s.name}`;
                const used = s.projects ?? [];
                const isOpen = open === key;
                return (
                  <li key={s.name}>
                    <button
                      type="button"
                      aria-expanded={used.length ? isOpen : undefined}
                      onMouseEnter={() => used.length && setOpen(key)}
                      onMouseLeave={() => setOpen((o) => (o === key ? null : o))}
                      onFocus={() => used.length && setOpen(key)}
                      onClick={() => setOpen(isOpen ? null : key)}
                      className={`relative z-10 inline-flex min-h-8 items-center rounded-[4px] border px-3 text-[length:var(--text-sm)] transition-colors duration-[var(--dur-short)] ${
                        isOpen ? "border-[var(--invert-bg)] bg-[var(--invert-bg)] text-[var(--invert-text)]" : "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--text-muted)]"
                      } ${s.level === "familiar" && !isOpen ? "text-[var(--text-muted)]" : ""}`}
                    >
                      {s.name}
                      {s.level === "daily" ? <span aria-label="daily use" className="ml-2 inline-block h-1 w-1 self-center bg-current" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-auto min-h-[3.5rem] pt-[var(--space-md)] text-[length:var(--text-sm)] text-[var(--text-muted)]" aria-live="polite">
              {(() => {
                const item = g.items.find((s) => open === `${g.category}:${s.name}`);
                if (!item?.projects?.length) return null;
                return (
                  <p>
                    <span className="label text-[var(--text-muted)]">Used in </span>
                    {item.projects.map((slug, i) => (
                      <span key={slug}>
                        {i ? ", " : ""}
                        {unlinked.includes(slug) ? (
                          <span className="text-[var(--text)]">{titles[slug] ?? slug}</span>
                        ) : (
                          <a href={`/projects/${slug}`} className="link text-[var(--text)]">
                            {titles[slug] ?? slug}
                          </a>
                        )}
                      </span>
                    ))}
                  </p>
                );
              })()}
            </div>
          </li>
        ))}
        <li className="flex flex-col justify-end bg-[var(--surface)] p-[var(--space-lg)] text-[length:var(--text-sm)] text-[var(--text-muted)]">
          <p className="label flex items-center">
            <span className="mr-2 inline-block h-1 w-1 bg-current" /> daily use
          </p>
          <p className="label mt-1 text-[var(--text-muted)]">dim = familiar</p>
        </li>
      </ul>
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute left-0 top-0 z-[1]" />
    </div>
  );
}
