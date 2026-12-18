import { portfolio } from "@/content/portfolio";
import { Rich } from "@/lib/text";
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
    <section id="projects" aria-labelledby="projects-title" className="relative px-5 py-28 sm:px-8 md:py-40">
      <SectionHeader
        id="projects"
        kicker="Selected work"
        title={<>Shipped, <em className="text-[var(--text-muted)]">not</em> sketched.</>}
        intro="Flagship builds first — the problem, what I built, my role and the number that matters. Hover to bring them into colour."
      />

      <div className="flex flex-col gap-28 md:gap-40">
        {flagship.map((p, i) => (
          <article key={p.slug} id={`project-${p.slug}`} aria-labelledby={`p-${p.slug}`} className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
            <ShatterLink
              href={`/projects/${p.slug}`}
              className={`group relative block aspect-[16/10] overflow-hidden border border-[var(--line)] bg-[var(--surface)] md:col-span-7 ${i % 2 ? "md:order-2" : ""}`}
            >
              <span data-cursor="view" className="absolute inset-0 z-10" aria-hidden />
              <DitherImage src={p.media.src} alt={p.media.alt} style="ordered" cell={3} reveal />
              <span className="label absolute left-3 top-3 z-10 bg-[var(--bg)] px-2 py-1 text-[var(--text-muted)]">
                {String(i + 1).padStart(2, "0")} / {p.category.join(" · ")}
              </span>
              <span className="sr-only">View case study: {p.title}</span>
            </ShatterLink>

            <Reveal className={`md:col-span-5 ${i % 2 ? "md:order-1" : ""}`}>
              <p className="label text-[var(--text-faint)]">
                Role: <Rich>{p.role}</Rich>
              </p>
              <h3 id={`p-${p.slug}`} className="display mt-3 text-5xl md:text-6xl">
                {p.title}
              </h3>
              <p className="mt-3 text-lg italic text-[var(--text-muted)] [font-family:var(--font-display)]">
                <Rich>{p.tagline}</Rich>
              </p>
              <dl className="mt-6 grid gap-4 text-[15px]">
                <div>
                  <dt className="label text-[var(--text-faint)]">Problem</dt>
                  <dd className="mt-1 text-[var(--text-muted)]"><Rich>{p.problem}</Rich></dd>
                </div>
                <div>
                  <dt className="label text-[var(--text-faint)]">What I built</dt>
                  <dd className="mt-1"><Rich>{p.solution}</Rich></dd>
                </div>
              </dl>
              <p className="mt-6 border-l-2 border-[var(--text)] pl-4">
                <span className="label block text-[var(--text-faint)]">Result</span>
                <span className="display text-3xl"><Rich>{p.metric}</Rich></span>
              </p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="label border border-[var(--line)] px-2 py-1 text-[var(--text-muted)]"><Rich>{s}</Rich></li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-6">
                <ShatterLink
                  href={`/projects/${p.slug}`}
                  className="label inline-flex items-center gap-2 bg-[var(--invert-bg)] px-5 py-3 text-[var(--invert-text)] transition-[filter] hover:brightness-90"
                >
                  View case study →
                </ShatterLink>
                <ProjectLinks links={p.links} />
              </div>
            </Reveal>
          </article>
        ))}
      </div>

      {rest.length > 0 && (
        <div className="mt-32 md:mt-44">
          <h3 className="label mb-8 text-[var(--text-faint)]">More projects</h3>
          <ProjectGrid projects={rest} />
        </div>
      )}
    </section>
  );
}
