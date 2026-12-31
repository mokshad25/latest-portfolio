import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { orderedProjects } from "@/components/sections/Projects";
import { ComparisonTable } from "@/components/work/ComparisonTable";
import { DemoButton, DemoHeader } from "@/components/work/DemoHeader";
import { IncidentTrace } from "@/components/work/IncidentTrace";
import { PipelineDiagram } from "@/components/work/PipelineDiagram";
import { ProjectFacts } from "@/components/work/ProjectFacts";
import { ProjectVisual } from "@/components/work/ProjectVisual";
import { Shot } from "@/components/work/Shot";
import s from "./case.module.css";

const find = (slug: string) => portfolio.projects.find((p) => p.slug === slug);

export function generateStaticParams() {
  return portfolio.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const p = find((await params).slug);
  return p ? { title: p.title, description: p.tagline } : {};
}

/** URL data is read inside Suspense so every case-study link shares one instant App Shell. */
export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[100svh]" aria-busy />}>
      <ProjectBody params={params} />
    </Suspense>
  );
}

async function ProjectBody({ params }: { params: Promise<{ slug: string }> }) {
  const p = find((await params).slug);
  if (!p) notFound();
  const next = orderedProjects[(orderedProjects.indexOf(p) + 1) % orderedProjects.length];

  const head = (
    <>
      <Link href="/#projects" className="label link inline-flex min-h-11 items-center">
        All work
      </Link>
      <header className={s.head}>
        <h1 className={s.title} data-long={p.title.length > 7 || undefined}>{p.title}</h1>
        <p className={s.hook}>{p.claim ?? p.tagline}</p>
        <div className={s.meta}>
          <div>
            {p.claim && <p>{p.tagline}</p>}
            <p>{p.role}</p>
          </div>
          <div className={s.links}>
            {p.video && <DemoButton />}
            {p.links.live && (
              <a href={p.links.live} target="_blank" rel="noopener" className="key key--primary">
                Open the demo
              </a>
            )}
            {p.links.github && (
              <a href={p.links.github} target="_blank" rel="noopener" className={p.links.live || p.video ? "key" : "key key--primary"}>
                {p.video ? "View on GitHub" : "Code"}
              </a>
            )}
          </div>
        </div>
      </header>
    </>
  );

  return (
    <article className={`shell ${s.page}`}>
      {p.video ? <DemoHeader video={p.video} title={p.title}>{head}</DemoHeader> : head}

      <div className={s.visual}>
        <ProjectVisual project={p} priority sizes="(max-width: 1440px) 92vw, 1312px" />
      </div>
      <ProjectFacts project={p} />

      <div className={s.brief}>
        <section>
          <h2 className={s.partTitle}>The problem</h2>
          <p className="lead">{p.problem}</p>
        </section>
        <section>
          <h2 className={s.partTitle}>{p.solutionTitle ?? "What I built"}</h2>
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
          {c.figure === "pipeline" && (
            <div className={s.figure}>
              <PipelineDiagram />
            </div>
          )}
          {c.figure === "comparison" && (
            <div className={s.figure}>
              <ComparisonTable />
            </div>
          )}
          {c.shot !== undefined && p.shots?.[c.shot] && (
            <div className={s.figure}>
              <Shot shot={p.shots[c.shot]} sizes="(max-width: 1440px) 92vw, 1312px" />
            </div>
          )}
        </section>
      ))}

      <section className={s.part}>
        <h2 className={s.partTitle}>Built with</h2>
        <p className="lead">{p.stack.join(", ")}</p>
      </section>

      <Link href={`/projects/${next.slug}`} className={s.next}>
        <span className="kicker">Next project</span>
        <span className="display">{next.title}</span>
      </Link>
    </article>
  );
}
