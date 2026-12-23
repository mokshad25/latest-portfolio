import type { Project } from "@/content/types";
import s from "./work.module.css";

export function ProjectFacts({ project: p, stacked }: { project: Project; stacked?: boolean }) {
  if (!p.facts) return null;
  return (
    <div className={s.factsWrap}>
      <dl className={`${s.facts} ${stacked ? s.factsStacked : ""}`}>
        {p.facts.map((f) => (
          <div key={f.label}>
            <dt className="small muted">{f.label}</dt>
            <dd className="mono">{f.value}</dd>
          </div>
        ))}
      </dl>
      {p.source && (
        <a href={p.source.url} target="_blank" rel="noopener" className="link tap small">
          {p.source.label}
        </a>
      )}
    </div>
  );
}
