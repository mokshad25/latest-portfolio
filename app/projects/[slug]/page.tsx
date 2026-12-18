import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { plain, Rich } from "@/lib/text";
import { DitherImage } from "@/components/DitherImage";
import { ProjectLinks } from "@/components/ProjectLinks";
import { sortProjects } from "@/components/sections/Projects";

export function generateStaticParams() {
  return portfolio.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = portfolio.projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.title, description: plain(p.tagline) };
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
  const { slug } = await params;
  const p = portfolio.projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const ordered = sortProjects(portfolio.projects);
  const next = ordered[(ordered.indexOf(p) + 1) % ordered.length];

  return (
    <article className="px-5 pb-28 pt-32 sm:px-8">
      <Link href={`/#project-${p.slug}`} className="label text-[var(--text-muted)] hover:text-[var(--text)]">
        ← All work
      </Link>
      <header className="mt-10 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <p className="label text-[var(--text-faint)]">{p.category.join(" · ")} · Role: <Rich>{p.role}</Rich></p>
          <h1 className="display mt-4 text-[clamp(3rem,9vw,9rem)]">{p.title}</h1>
          <p className="display mt-4 text-2xl italic text-[var(--text-muted)]">
            <Rich>{p.tagline}</Rich>
          </p>
        </div>
        <div className="flex flex-col justify-end gap-4 md:col-span-4">
          <p className="border-l-2 border-[var(--text)] pl-4">
            <span className="label block text-[var(--text-faint)]">Result</span>
            <span className="display text-4xl"><Rich>{p.metric}</Rich></span>
          </p>
          <ProjectLinks links={p.links} />
        </div>
      </header>

      <div className="group relative mt-14 aspect-[16/9] overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
        <DitherImage src={p.media.src} alt={p.media.alt} cell={3} reveal priority />
        <span className="label absolute bottom-3 left-3 bg-[var(--bg)] px-2 py-1 text-[var(--text-faint)]">Hover for colour</span>
      </div>

      <div className="mt-16 grid gap-14 md:grid-cols-12">
        <dl className="flex flex-col gap-8 md:col-span-4">
          <div>
            <dt className="label text-[var(--text-faint)]">Problem</dt>
            <dd className="mt-2"><Rich>{p.problem}</Rich></dd>
          </div>
          <div>
            <dt className="label text-[var(--text-faint)]">Stack</dt>
            <dd className="mt-2 flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <span key={s} className="label border border-[var(--line)] px-2 py-1 text-[var(--text-muted)]"><Rich>{s}</Rich></span>
              ))}
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-10 md:col-span-8">
          <section>
            <h2 className="display text-4xl">What I built</h2>
            <p className="mt-3 max-w-2xl text-lg text-[var(--text-muted)]"><Rich>{p.solution}</Rich></p>
          </section>
          {(p.caseStudy ?? [{ heading: "Case study", body: "[TBD] Write-up, architecture diagram and results." }]).map((c) => (
            <section key={c.heading}>
              <h2 className="display text-4xl">{c.heading}</h2>
              <p className="mt-3 max-w-2xl text-lg text-[var(--text-muted)]"><Rich>{c.body}</Rich></p>
            </section>
          ))}
        </div>
      </div>

      {next && next.slug !== p.slug && (
        <Link href={`/projects/${next.slug}`} className="group mt-28 block border-t border-[var(--line)] pt-10">
          <span className="label text-[var(--text-faint)]">Next project</span>
          <span className="display mt-2 block text-[clamp(2.5rem,7vw,7rem)] transition-colors group-hover:text-[var(--text-muted)]">{next.title} →</span>
        </Link>
      )}
    </article>
  );
}
