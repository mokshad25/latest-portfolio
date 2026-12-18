import { portfolio } from "@/content/portfolio";
import { isReal, keep, Rich } from "@/lib/text";
import { DotLine } from "../DotLine";
import { DitherImage } from "../DitherImage";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

export function Experience() {
  const { experience } = portfolio;
  return (
    <section data-ascii="computer" id="experience" aria-labelledby="experience-title" className="iris-panel relative pt-[var(--section-gap)]">
      <div className="shell">
        <SectionHeader id="experience" kicker="Experience" title="From UI intern to AI team lead" />
        <div className="relative">
          <div data-ascii-box aria-hidden className="pointer-events-none absolute -top-[13rem] left-0 h-[11rem] w-full opacity-35 md:top-[7.5rem] md:h-[10.5rem] md:w-[calc(25%-3.5rem)] md:opacity-100" />
          <DotLine />
          <Reveal as="ol" className="flex flex-col gap-[var(--space-2xl)]">
            {experience.map((job) => (
              <li key={job.role + job.company} className="relative grid gap-x-[var(--gap-columns)] gap-y-[var(--space-sm)] pl-12 md:grid-cols-12 md:pl-0">
                <div className="label flex flex-col gap-1 text-[var(--text-muted)] md:col-span-3 md:pr-10 md:pt-2 md:text-right">
                  {keep(job.start) || keep(job.end) ? (
                    <span className="num text-[var(--text)]">
                      <Rich>{`${job.start} – ${job.end}`}</Rich>
                    </span>
                  ) : null}
                  <span>
                    <Rich>{job.type}</Rich>
                  </span>
                  {keep(job.location) ? (
                    <span>
                      <Rich>{job.location}</Rich>
                    </span>
                  ) : null}
                </div>
                {/* node on the line: logo dithered, or a monogram */}
                <div className="absolute left-0 top-0 h-8 w-8 overflow-hidden rounded-[var(--radius-input)] border border-[var(--line-2)] bg-[var(--bg)] md:left-[25%]">
                  {job.logo ? (
                    <DitherImage src={job.logo} alt={`${job.company} logo`} cell={2} fit="contain" />
                  ) : (
                    <span aria-hidden className="grid h-full w-full place-items-center font-[family-name:var(--font-display)] text-xs font-semibold">
                      {job.company.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 md:col-span-9 md:pl-16">
                  <h3 className="text-[length:var(--text-2xl)] font-semibold tracking-[var(--tracking-display)] md:text-[length:var(--text-3xl)]">
                    <Rich>{job.role}</Rich>
                  </h3>
                  <p className="mt-1 text-[length:var(--text-lg)] text-[var(--text-muted)]">
                    {isReal(job.companyUrl) ? (
                      <a href={job.companyUrl} target="_blank" rel="noopener" className="link">
                        {job.company}
                      </a>
                    ) : (
                      job.company
                    )}
                  </p>
                  <ul className="mt-[var(--space-lg)] flex max-w-[68ch] flex-col gap-3">
                    {job.bullets.filter(keep).map((b) => (
                      <li key={b} className="flex gap-3">
                        <span aria-hidden className="mt-[0.75em] h-px w-3 shrink-0 bg-[var(--text-muted)]" />
                        <span>
                          <Rich>{b}</Rich>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-[var(--space-lg)] flex flex-wrap gap-2" aria-label="Tech">
                    {job.tech.filter(keep).map((t) => (
                      <li key={t} className="tag">
                        <Rich>{t}</Rich>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
