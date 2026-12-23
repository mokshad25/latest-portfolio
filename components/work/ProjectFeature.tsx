import Link from "next/link";
import type { Project } from "@/content/types";
import { ProjectFacts } from "./ProjectFacts";
import { ProjectVisual } from "./ProjectVisual";
import s from "./work.module.css";

/** One featured project. Always in this order: name and hook, picture, three numbers, ways in. */
export function ProjectFeature({ project: p, layout }: { project: Project; layout: "wide" | "right" | "left" }) {
  return (
    <article id={`project-${p.slug}`} aria-labelledby={`project-${p.slug}-name`} className={s.feature} data-layout={layout}>
      <header className={s.head}>
        <h3 id={`project-${p.slug}-name`} className={s.name} data-long={p.title.length > 7 || undefined}>
          <Link href={`/projects/${p.slug}`} className="sharpen">
            {p.title}
          </Link>
        </h3>
        <p className={s.hook}>{p.claim}</p>
      </header>
      <div className={s.visual}>
        <ProjectVisual project={p} />
      </div>
      <div className={s.text}>
        <ProjectFacts project={p} stacked={layout !== "wide"} />
        <p className={s.credit}>{p.role}</p>
        <p className={s.links}>
          <Link href={`/projects/${p.slug}`} className="key key--primary">
            How it works<span className="sr-only">: {p.title}</span>
          </Link>
          {p.links.github && (
            <a href={p.links.github} target="_blank" rel="noopener" className="key">
              Code<span className="sr-only"> for {p.title}</span>
            </a>
          )}
        </p>
      </div>
    </article>
  );
}
