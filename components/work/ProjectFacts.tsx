import type { Project } from "@/content/types";
import s from "./work.module.css";

/** Three measured numbers, each with what it means, and where to check them. */
export function ProjectFacts({ project: p }: { project: Project }) {
  if (!p.facts) return null;
  return (
    <div className={s.factsWrap}>
      <dl className={s.facts}>
        {p.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd className="mono">{f.value}</dd>
          </div>
        ))}
      </dl>
      {p.source && (
        <a href={p.source.url} target="_blank" rel="noopener" className={`link ${s.source}`}>
          {p.source.label}
        </a>
      )}
    </div>
  );
}
