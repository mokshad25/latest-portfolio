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
    <article className="pb-[var(--space-3xl)] pt-[calc(var(--nav-h)+var(--space-xl))]">
      <div className="shell">
        <Link href={`/#project-${p.slug}`} className="label link inline-flex min-h-11 items-center text-[var(--text-muted)]">
          All work
        </Link>
        <header className="mt-[var(--space-lg)] grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-[var(--space-xl)] md:grid-cols-12 md:items-end">
          <div className="min-w-0 md:col-span-8">
            <h1 className="max-w-[16ch] text-[length:var(--text-display)]">{p.title}</h1>
            <p className="lead mt-[var(--space-md)] max-w-[44ch] text-[var(--text-muted)]">
              <Rich>{p.tagline}</Rich>
            </p>
            <div className="mt-[var(--space-lg)] flex flex-wrap items-center gap-x-4 gap-y-2">
              <ul className="flex flex-wrap gap-1.5" aria-label="Category">
                {p.category.map((c) => (
                  <li key={c} className="tag text-[var(--text)]">{c}</li>
                ))}
              </ul>
              <p className="label text-[var(--text-muted)]">
                Role: <span className="text-[var(--text)]"><Rich>{p.role}</Rich></span>
              </p>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-[var(--space-md)] md:col-span-4">
            <p className="flex flex-col gap-1 border-l-2 border-[var(--text)] pl-4">
              <span className="label text-[var(--text-muted)]">Result</span>
              <span className="display text-[length:var(--text-3xl)]"><Rich>{p.metric}</Rich></span>
            </p>
            <ProjectLinks links={p.links} />
          </div>
        </header>

        <div className="cut group relative mt-[var(--space-2xl)] aspect-[16/9] overflow-hidden">
          <DitherImage src={p.media.src} alt={p.media.alt} cell={3} reveal priority />
          <span className="label absolute bottom-3 left-3 rounded-[4px] bg-[var(--bg)] px-2 py-1 text-[var(--text-muted)]">Hover for colour</span>
        </div>

        <div className="mt-[var(--space-3xl)] grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-[var(--space-2xl)] md:grid-cols-12">
          <dl className="flex min-w-0 flex-col gap-[var(--space-xl)] md:col-span-3">
            <div className="border-t border-[var(--line)] pt-[var(--space-md)]">
              <dt className="label text-[var(--text-muted)]">Problem</dt>
              <dd className="m-0 mt-2"><Rich>{p.problem}</Rich></dd>
            </div>
            <div className="border-t border-[var(--line)] pt-[var(--space-md)]">
              <dt className="label text-[var(--text-muted)]">Stack</dt>
              <dd className="m-0 mt-3 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span key={s} className="tag"><Rich>{s}</Rich></span>
                ))}
              </dd>
            </div>
          </dl>
          <div className="flex min-w-0 flex-col gap-[var(--space-3xl)] md:col-span-8 md:col-start-5">
            <section className="border-t border-[var(--line)] pt-[var(--space-md)]">
              <h2 className="text-[length:var(--text-section)]">What I built</h2>
              <p className="mt-[var(--space-md)] max-w-[65ch] text-[length:var(--text-lg)] leading-[1.6] text-[var(--text-muted)]"><Rich>{p.solution}</Rich></p>
            </section>
            {(p.caseStudy ?? [{ heading: "Case study", body: "[TBD] Write-up, architecture diagram and results." }]).map((c) => (
              <section key={c.heading} className="border-t border-[var(--line)] pt-[var(--space-md)]">
                <h2 className="text-[length:var(--text-section)]">{c.heading}</h2>
                <p className="mt-[var(--space-md)] max-w-[65ch] text-[length:var(--text-lg)] leading-[1.6] text-[var(--text-muted)]"><Rich>{c.body}</Rich></p>
              </section>
            ))}
          </div>
        </div>

        {next && next.slug !== p.slug && (
          <Link href={`/projects/${next.slug}`} className="group mt-[var(--section-gap-s)] flex flex-col gap-2 border-t border-[var(--line)] pt-[var(--space-xl)]">
            <span className="label text-[var(--text-muted)]">Next project</span>
            <span className="display text-[length:var(--text-display-s)] transition-colors duration-[var(--dur-short)] group-hover:text-[var(--text-muted)]">{next.title}</span>
          </Link>
        )}
      </div>
    </article>
  );
}
