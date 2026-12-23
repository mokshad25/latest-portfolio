"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project, ProjectCategory } from "@/content/types";
import { getLenis } from "@/lib/lenis";
import { keep, Rich } from "@/lib/text";
import { DitherImage } from "./DitherImage";
import { ShatterLink } from "./GlassShatter";
import { ProjectLinks } from "./ProjectLinks";

const FILTERS: ("All" | ProjectCategory)[] = ["All", "AI/ML", "Backend", "Security", "Full-stack"];

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [f]);
  const available = FILTERS.filter((x) => x === "All" || projects.some((p) => p.category.includes(x)));
  const shown = f === "All" ? projects : projects.filter((p) => p.category.includes(f));
  // no orphan on the last row: the lead card widens to fill the gap the count would leave
  const n = shown.length;
  const leadSm = n > 1 && n % 2 === 1;
  const leadLg = n > 1 && n % 3 !== 0;
  const lead = `${leadSm ? "sm:col-span-2" : ""} ${
    leadLg
      ? `${n % 3 === 1 ? "lg:col-span-3" : "lg:col-span-2"} lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:content-start lg:gap-x-[var(--space-xl)]`
      : "lg:col-span-1 lg:flex"
  }`;
  return (
    <>
      <div role="group" aria-label="Filter projects" className="seg mb-[var(--space-xl)]">
        {available.map((x) => (
          <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)}>
            {x}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-[var(--gap-columns)] sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, idx) => (
          <li
            key={p.slug}
            id={`project-${p.slug}`}
            className={`${idx === 0 ? lead : ""} group flex min-w-0 flex-col rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-[var(--space-md)] transition-colors duration-[var(--dur-short)] hover:border-[var(--line-2)]`}
          >
            <ShatterLink href={`/projects/${p.slug}`} className={`relative mb-[var(--space-lg)] block aspect-[16/9] overflow-hidden rounded-[4px] border border-[var(--line)] bg-[var(--bg)] ${idx === 0 && leadLg ? "lg:row-span-5 lg:mb-0 lg:aspect-auto lg:min-h-[260px]" : ""}`}>
              <span data-cursor="view" className="absolute inset-0 z-10" aria-hidden />
              <DitherImage src={p.media.src} alt={p.media.alt} cell={3} reveal />
              <span className="sr-only">Open {p.title}</span>
            </ShatterLink>
            <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Category">
              {p.category.map((c) => (
                <li key={c} className="label text-[var(--text-muted)]">{c}</li>
              ))}
            </ul>
            <h4 className="mt-2 text-[length:var(--text-xl)] font-semibold">{p.title}</h4>
            <p className={`mt-2 flex-1 text-[var(--text-muted)] ${idx === 0 && leadLg ? "lg:flex-none" : ""}`}>
              <Rich>{p.tagline}</Rich>
            </p>
            <ul className="mt-[var(--space-md)] flex flex-wrap gap-2" aria-label="Stack">
              {p.stack.filter(keep).map((s) => (
                <li key={s} className="tag"><Rich>{s}</Rich></li>
              ))}
            </ul>
            <div className="mt-[var(--space-sm)]">
              <ProjectLinks links={p.links} size="sm" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
