import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { orderedProjects } from "@/components/sections/Work";
import { IncidentTrace } from "@/components/trace/IncidentTrace";
import { ProjectFacts } from "@/components/work/ProjectFacts";
import { ProjectVisual } from "@/components/work/ProjectVisual";
import { Shot } from "@/components/work/Shot";
import s from "./case.module.css";

const find = (slug: string) => portfolio.projects.find((p) => p.slug === slug);

// Every case study is static and links to it prefetch the whole page, so there is nothing to stream in.
export const instant = false;

export const generateStaticParams = () => portfolio.projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const path = `/projects/${p.slug}`;
  return { title: p.title, description: p.tagline, alternates: { canonical: path }, openGraph: { title: p.title, description: p.tagline, url: path, type: "article" } };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  "use cache";
  const p = find((await params).slug);
  if (!p) notFound();
  const next = orderedProjects[(orderedProjects.indexOf(p) + 1) % orderedProjects.length];

  return (
    <article className={`shell ${s.page}`}>
      <header className={s.head}>
        <h1 className={`wide ${s.title}`}>{p.title}</h1>
        <p className={s.tagline}>{p.claim ?? p.tagline}</p>
        <div className={s.meta}>
          <p className="muted">{p.role}</p>
          <p className={s.links}>
            {p.links.live && <a href={p.links.live} target="_blank" rel="noopener" className="btn btn--solid">Open the demo</a>}
            {p.links.github && <a href={p.links.github} target="_blank" rel="noopener" className={p.links.live ? "btn" : "btn btn--solid"}>Read the code</a>}
          </p>
        </div>
      </header>

      <div className={s.visual}>
        <ProjectVisual project={p} priority />
      </div>
      <ProjectFacts project={p} />

      <div className={s.brief}>
        <section>
          <h2 className="h-title">The problem</h2>
          <p className="lead">{p.problem}</p>
        </section>
        <section>
          <h2 className="h-title">What I built</h2>
          <p className="lead">{p.solution}</p>
        </section>
      </div>

      {p.caseStudy?.map((c) => (
        <section key={c.heading} className={s.part}>
          <h2 className={s.partTitle}>{c.heading}</h2>
          <p className="lead">{c.body}</p>
          {c.figure === "incident" && (
            <div className={s.figure}>
              <IncidentTrace />
            </div>
          )}
          {c.shot !== undefined && p.shots?.[c.shot] && (
            <div className={s.figure}>
              <Shot shot={p.shots[c.shot]} sizes="(max-width: 1560px) 92vw, 1360px" />
            </div>
          )}
        </section>
      ))}

      <section className={s.part}>
        <h2 className={s.partTitle}>Built with</h2>
        <p className="lead">{p.stack.join(", ")}</p>
      </section>

      <Link prefetch href={`/projects/${next.slug}`} className={s.next}>
        <span className="muted">Next project</span>
        <span className="wide">{next.title}</span>
      </Link>
      <Link href="/#work" className="link link--strong">All work</Link>
    </article>
  );
}
