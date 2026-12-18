"use client";

import { useState } from "react";
import type { Project, ProjectCategory } from "@/content/types";
import { Rich } from "@/lib/text";
import { DitherImage } from "./DitherImage";
import { ShatterLink } from "./GlassShatter";
import { ProjectLinks } from "./ProjectLinks";

const FILTERS: ("All" | ProjectCategory)[] = ["All", "AI/ML", "Backend", "Security", "Full-stack"];

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [f, setF] = useState<(typeof FILTERS)[number]>("All");
  const available = FILTERS.filter((x) => x === "All" || projects.some((p) => p.category.includes(x)));
  const shown = f === "All" ? projects : projects.filter((p) => p.category.includes(f));

  return (
    <>
      <div role="group" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
        {available.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={f === x}
            onClick={() => setF(x)}
            className={`label border px-3 py-2 transition-colors ${
              f === x ? "border-[var(--text)] bg-[var(--invert-bg)] text-[var(--invert-text)]" : "border-[var(--line)] text-[var(--text-muted)] hover:border-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            {x}
          </button>
        ))}
      </div>
      <ul className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <li key={p.slug} id={`project-${p.slug}`} className="group flex flex-col bg-[var(--bg)] p-5 transition-colors hover:bg-[var(--surface)]">
            <ShatterLink href={`/projects/${p.slug}`} className="relative mb-5 block aspect-[16/9] overflow-hidden border border-[var(--line)]">
              <span data-cursor="view" className="absolute inset-0 z-10" aria-hidden />
              <DitherImage src={p.media.src} alt={p.media.alt} cell={3} reveal />
              <span className="sr-only">Open {p.title}</span>
            </ShatterLink>
            <p className="label text-[var(--text-faint)]">{p.category.join(" · ")}</p>
            <h4 className="display mt-2 text-3xl">{p.title}</h4>
            <p className="mt-2 flex-1 text-[15px] text-[var(--text-muted)]">
              <Rich>{p.tagline}</Rich>
            </p>
            <p className="label mt-4 text-[var(--text-faint)]">
              <Rich>{p.stack.join(" · ")}</Rich>
            </p>
            <div className="mt-4">
              <ProjectLinks links={p.links} size="sm" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
