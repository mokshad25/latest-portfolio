import Link from "next/link";
import { portfolio } from "@/content/portfolio";
import { ProjectFeature } from "../work/ProjectFeature";
import s from "../work/work.module.css";

export const orderedProjects = [...portfolio.projects].sort((a, b) => a.order - b.order);
const LAYOUTS = ["wide", "right", "left"] as const;

/** Work: three featured projects, then everything else as plain rows. */
export function Projects() {
  const featured = orderedProjects.filter((p) => p.featured);
  const rest = orderedProjects.filter((p) => !p.featured);
  return (
    <section id="projects" aria-labelledby="projects-title" className="relative pt-[var(--section-gap)]">
      <div className="shell">
        <h2 id="projects-title" className={`kicker ${s.section}`}>
          Selected work
        </h2>
        {featured.map((p, i) => (
          <ProjectFeature key={p.slug} project={p} layout={LAYOUTS[i % LAYOUTS.length]} />
        ))}
        <div className={s.more}>
          <h3 className={s.moreTitle}>Also built</h3>
          <ul className={s.list}>
            {rest.map((p) => (
              <li key={p.slug} id={`project-${p.slug}`} className={s.item}>
                <h4>
                  <Link href={`/projects/${p.slug}`}>{p.title}</Link>
                </h4>
                <p>{p.tagline}</p>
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
      </div>
    </section>
  );
}
