import { portfolio } from "@/content/portfolio";
import { keep, Rich } from "@/lib/text";
import { DitherImage } from "../DitherImage";
import { ShatterLink } from "../GlassShatter";
import { ProjectLinks } from "../ProjectLinks";
import { ProjectGrid } from "../ProjectGrid";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

/** AI/ML first, then by `order`. */
export const sortProjects = <T extends { category: string[]; order: number }>(ps: T[]) =>
  [...ps].sort((a, b) => Number(b.category.includes("AI/ML")) - Number(a.category.includes("AI/ML")) || a.order - b.order);

export function Projects() {
  const all = sortProjects(portfolio.projects);
  const flagship = all.filter((p) => p.featured).slice(0, 4);
  const rest = all.filter((p) => !flagship.includes(p));

  return (
    <section data-ascii="projects" id="projects" aria-labelledby="projects-title" className="relative pt-[var(--section-gap)]">
      <div data-ascii-box aria-hidden className="pointer-events-none absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(var(--section-gap)+var(--space-lg))] h-[10rem] opacity-35 md:left-auto md:right-[max(var(--gutter),calc(50%-720px+var(--gutter)))] md:top-[calc(var(--section-gap)+3.5rem)] md:h-[9rem] md:w-[34%] md:opacity-100" />
      <div className="shell">
        <SectionHeader
          id="projects"
          kicker="Work"
          title={<>Shipped, <span>not</span> sketched</>}
          intro="Flagship builds first. Each shows the problem, what I built, my role and the number that matters"
        />

        <div className="flex flex-col">
          {flagship.map((p, i) => (
            <article
              key={p.slug}
              id={`project-${p.slug}`}
              aria-labelledby={`p-${p.slug}`}
              className={`grid items-start gap-x-[var(--gap-columns)] gap-y-[var(--space-xl)] py-[var(--space-2xl)] lg:grid-cols-12 ${i ? "border-t border-[var(--line)]" : "pt-0"}`}
            >
              <ShatterLink
                href={`/projects/${p.slug}`}
                className="cut group relative block aspect-[16/10] overflow-hidden lg:sticky lg:top-[calc(var(--nav-h)+var(--space-lg))] lg:col-span-7"
              >
                <span data-cursor="view" className="absolute inset-0 z-10" aria-hidden />
                <DitherImage src={p.media.src} alt={p.media.alt} style="ordered" cell={3} reveal />
                <span className="absolute left-3 top-3 z-10 flex flex-wrap items-center gap-1.5">
                  <span className="label num rounded-[4px] bg-[var(--bg)] px-2 py-1 text-[var(--text)]">{String(i + 1).padStart(2, "0")} /</span>
                  {p.category.map((c) => (
                    <span key={c} className="label rounded-[4px] bg-[var(--bg)] px-2 py-1 text-[var(--text-muted)]">
                      {c}
                    </span>
                  ))}
                </span>
                <span className="sr-only">View case study: {p.title}</span>
              </ShatterLink>

              <Reveal className="min-w-0 lg:col-span-5">
                <h3 id={`p-${p.slug}`} className="text-[length:var(--text-3xl)] font-semibold md:text-[length:var(--text-display-s)]">
                  {p.title}
                </h3>
                <p className="lead mt-[var(--space-sm)] text-[var(--text-muted)]">
                  <Rich>{p.tagline}</Rich>
                </p>
                {keep(p.role) ? (
                  <p className="label mt-[var(--space-md)] text-[var(--text-muted)]">
                    Role: <span className="text-[var(--text)]"><Rich>{p.role}</Rich></span>
                  </p>
                ) : null}
                <dl className="mt-[var(--space-lg)] grid gap-[var(--space-md)] border-t border-[var(--line)] pt-[var(--space-lg)]">
                  <div className="grid gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
                    <dt className="label pt-0.5 text-[var(--text-muted)]">Problem</dt>
                    <dd className="m-0 text-[var(--text-muted)]"><Rich>{p.problem}</Rich></dd>
                  </div>
                  <div className="grid gap-1 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
                    <dt className="label pt-0.5 text-[var(--text-muted)]">What I built</dt>
                    <dd className="m-0"><Rich>{p.solution}</Rich></dd>
                  </div>
                </dl>
                {keep(p.metric) ? (
                  <p className="mt-[var(--space-lg)] flex flex-col gap-1 border-l-2 border-[var(--text)] pl-4">
                    <span className="label text-[var(--text-muted)]">Result</span>
                    <span className="display text-[length:var(--text-2xl)]"><Rich>{p.metric}</Rich></span>
                  </p>
                ) : null}
                <ul className="mt-[var(--space-lg)] flex flex-wrap gap-2" aria-label="Stack">
                  {p.stack.filter(keep).map((s) => (
                    <li key={s} className="tag"><Rich>{s}</Rich></li>
                  ))}
                </ul>
                <div className="mt-[var(--space-xl)] flex flex-wrap items-center gap-x-6 gap-y-3">
                  <ShatterLink href={`/projects/${p.slug}`} className="key">
                    View case study
                  </ShatterLink>
                  <ProjectLinks links={p.links} />
                </div>
              </Reveal>
            </article>
          ))}
        </div>

        {rest.length > 0 && (
          <div data-ascii="more" className="mt-[var(--space-3xl)] border-t border-[var(--line)] pt-[var(--space-lg)]">
            <div aria-hidden className="relative h-0">
              <div data-ascii-box aria-hidden className="pointer-events-none absolute -top-[5rem] left-0 h-[7rem] w-full opacity-35 md:left-auto md:right-0 md:-top-[5.5rem] md:h-[9rem] md:w-[55%] md:opacity-100" />
            </div>
            <h3 className="mb-[var(--space-xl)] text-[length:var(--text-title)]">More projects</h3>
            <ProjectGrid projects={rest} />
          </div>
        )}
      </div>
    </section>
  );
}
