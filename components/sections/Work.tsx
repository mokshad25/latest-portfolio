import Link from "next/link";
import { portfolio } from "@/content/portfolio";
import { ProjectSpread } from "../work/ProjectSpread";
import s from "../work/work.module.css";

export const orderedProjects = [...portfolio.projects].sort((a, b) => a.order - b.order);
const LAYOUTS = ["wide", "right", "left"] as const;

export function Work() {
  const flagships = orderedProjects.filter((p) => p.featured);
  const rest = orderedProjects.filter((p) => !p.featured);
  return (
    <section id="work" aria-label="Work" className="shell">
      <h2 className="sr-only">Work</h2>
      {flagships.map((p, i) => (
        <ProjectSpread key={p.slug} project={p} layout={LAYOUTS[i % 3]} />
      ))}
      <div className={s.more}>
        <h3 className="h-section" data-quake="0.4">Also built</h3>
        <ul className={s.list}>
          {rest.map((p) => (
            <li key={p.slug} className={s.item}>
              <h4>
                <Link prefetch href={`/projects/${p.slug}`}>{p.title}</Link>
              </h4>
              <p className="muted">{p.tagline}</p>
              <span className={s.itemLinks}>
                {p.links.live && (
                  <a href={p.links.live} target="_blank" rel="noopener" className="link">
                    Demo<span className="sr-only"> of {p.title}</span>
                  </a>
                )}
                {p.links.github && (
                  <a href={p.links.github} target="_blank" rel="noopener" className="link">
                    Code<span className="sr-only"> for {p.title}</span>
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
