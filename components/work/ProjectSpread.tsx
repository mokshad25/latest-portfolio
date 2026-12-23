import Link from "next/link";
import type { Project } from "@/content/types";
import { Reveal } from "../Reveal";
import { ProjectFacts } from "./ProjectFacts";
import { ProjectVisual } from "./ProjectVisual";
import s from "./work.module.css";

/** One flagship: its claim, its picture, what was measured, and two ways in. */
export function ProjectSpread({ project: p, layout }: { project: Project; layout: "wide" | "right" | "left" }) {
  return (
    <article id={`project-${p.slug}`} className={s.spread} data-layout={layout}>
      <header className={s.head}>
        <h3 className={`wide ${s.title}`} data-quake="1">
          <Link prefetch href={`/projects/${p.slug}`}>{p.title}</Link>
        </h3>
        <p className={s.claim}>{p.claim}</p>
      </header>
      <Reveal className={s.visual}>
        <ProjectVisual project={p} />
      </Reveal>
      <Reveal className={s.text}>
        <p>{p.tagline}</p>
        <p className="muted small">{p.role}</p>
        <ProjectFacts project={p} stacked={layout !== "wide"} />
        <p className={s.links}>
          <Link prefetch href={`/projects/${p.slug}`} className="btn">
            How it works<span className="sr-only">: {p.title}</span>
          </Link>
          <a href={p.links.github} target="_blank" rel="noopener" className="link link--strong">
            Code<span className="sr-only"> for {p.title}</span>
          </a>
        </p>
      </Reveal>
    </article>
  );
}
