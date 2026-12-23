import { ViewTransition } from "react";
import type { Project } from "@/content/types";
import { PolicyGauge } from "../trace/PolicyGauge";
import { ThroughputChart } from "../trace/ThroughputChart";
import { Shot } from "./Shot";

export const hasVisual = (p: Project) => p.slug === "tremor" || p.slug === "stockguard" || !!p.shots?.length;

/** A project's lead picture. The same element on the home page and the case study, so it carries across. */
export function ProjectVisual({ project: p, priority }: { project: Project; priority?: boolean }) {
  if (!hasVisual(p)) return null;
  return (
    <ViewTransition name={`work-${p.slug}`} share="morph" default="none">
      <div>{p.slug === "tremor" ? <ThroughputChart /> : p.slug === "stockguard" ? <PolicyGauge /> : <Shot shot={p.shots![0]} priority={priority} />}</div>
    </ViewTransition>
  );
}
