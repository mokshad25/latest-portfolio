"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SkillGroup } from "@/content/types";
import { SkillGraph } from "./SkillGraph";
import { SkillsPour } from "./SkillsPour";

/**
 * Skills: the live graph is the main view (768px and up), with a Graph / Grid toggle.
 * Below 768px the graph can't be used, so the grid (with its pour) is always shown.
 */
export function SkillsView({
  groups,
  projects,
  titles,
}: {
  groups: SkillGroup[];
  projects: { slug: string; title: string }[];
  titles: Record<string, string>;
}) {
  const [view, setView] = useState<"graph" | "grid">("graph");

  // the grid was display:none while the graph showed: re-measure scroll triggers once it is back
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [view]);

  const toggle = (
      <div role="group" aria-label="Skills view" className="seg hidden md:inline-flex">
        <button type="button" aria-pressed={view === "graph"} onClick={() => setView("graph")}>
          Graph
        </button>
        <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
          Grid
        </button>
      </div>
  );

  return (
    <div>
      {view === "graph" ? (
        <SkillGraph groups={groups} projects={projects} toolbar={toggle} />
      ) : (
        <div className="mb-[var(--space-md)] hidden md:block">{toggle}</div>
      )}
      <div className={view === "graph" ? "md:hidden" : ""}>
        <SkillsPour groups={groups} titles={titles} />
      </div>
    </div>
  );
}
