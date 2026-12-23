import type { Project } from "@/content/types";
import { PolicyGauge } from "./PolicyGauge";
import { Shot } from "./Shot";
import { ThroughputChart } from "./ThroughputChart";

/** A project's lead picture: its own chart or control where it has one, otherwise its first screenshot. */
export function ProjectVisual({ project: p, priority, sizes }: { project: Project; priority?: boolean; sizes?: string }) {
  if (p.slug === "tremor") return <ThroughputChart />;
  if (p.slug === "stockguard") return <PolicyGauge />;
  return p.shots?.length ? <Shot shot={p.shots[0]} priority={priority} sizes={sizes} /> : null;
}
