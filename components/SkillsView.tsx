"use client";

import { useState } from "react";
import type { SkillGroup } from "@/content/types";
import { RING_ORDER, SkillRing } from "./skills/SkillRing";
import s from "./skills/skills.module.css";

/**
 * The ring on wide screens, with area filters and a switch to a plain list. Phones get the list. The list is
 * always in the page, so screen readers never depend on the canvas.
 */
export function SkillsView({ groups, projects }: { groups: SkillGroup[]; projects: { slug: string; title: string }[] }) {
  const [view, setView] = useState<"map" | "list">("map");
  const [area, setArea] = useState("All");
  const titles = Object.fromEntries(projects.map((p) => [p.slug, p.title]));
  const areas = ["All", ...RING_ORDER.filter((c) => groups.some((g) => g.category === c && g.items.some((i) => i.projects?.length)))];
  return (
    <div className={s.view} data-view={view}>
      <div className={s.controls}>
        <div role="group" aria-label="Filter the map by area" className={s.areas} data-off={view === "list" || undefined}>
          {areas.map((c) => (
            <button key={c} type="button" aria-pressed={area === c} onClick={() => setArea(c)}>
              {c}
            </button>
          ))}
        </div>
        <button type="button" className="link link--strong" onClick={() => setView(view === "map" ? "list" : "map")}>
          {view === "map" ? "Show as a list" : "Show as a map"}
        </button>
      </div>
      {view === "map" && (
        <div className={s.map}>
          <SkillRing groups={groups} projects={projects} mode={area} />
        </div>
      )}
      <dl className={s.list}>
        {groups.map((g) => (
          <div key={g.category}>
            <dt className="h-title">{g.category}</dt>
            <dd>
              <ul>
                {g.items.map((i) => (
                  <li key={i.name}>
                    <strong>{i.name}</strong>
                    {i.projects?.length ? <span className="small muted">{i.projects.map((p) => titles[p]).filter(Boolean).join(", ")}</span> : null}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
