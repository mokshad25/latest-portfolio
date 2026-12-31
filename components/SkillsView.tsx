"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SkillGroup } from "@/content/types";
import { RING_ORDER, SkillRing } from "./skills/SkillRing";
import { SkillsPour } from "./SkillsPour";

/**
 * Skills: the skills ring is the main view, with a Graph / Grid toggle and area filters.
 * Under 600px it opens in the Grid view (the ring is still one click away).
 */
export function SkillsView({
  groups,
  projects,
  titles,
  unlinked,
}: {
  groups: SkillGroup[];
  projects: { slug: string; title: string }[];
  titles: Record<string, string>;
  /** Slugs that have no project page. */
  unlinked: string[];
}) {
  const [view, setView] = useState<"graph" | "grid">("graph");
  const [cat, setCat] = useState<string>("All");

  // open in Grid on narrow screens (decided once, on mount)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time viewport check after hydration
    if (innerWidth < 600) setView("grid");
  }, []);

  // the grid was unmounted while the ring showed: re-measure scroll triggers once it is back
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [view]);

  const cats = ["All", ...RING_ORDER.filter((c) => groups.some((g) => g.category === c && g.items.some((i) => i.projects?.length)))];

  return (
    <div>
      <div className="mb-[var(--space-md)] flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Skills view" className="seg">
          <button type="button" aria-pressed={view === "graph"} onClick={() => setView("graph")}>
            Graph
          </button>
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
            Grid
          </button>
        </div>
        <div role="group" aria-label="Filter by area" className="seg" style={{ visibility: view === "graph" ? undefined : "hidden" }}>
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      {view === "graph" ? <SkillRing groups={groups} projects={projects} mode={cat} /> : <SkillsPour groups={groups} titles={titles} unlinked={unlinked} />}
    </div>
  );
}
