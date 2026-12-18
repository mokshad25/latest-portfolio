import { portfolio } from "@/content/portfolio";
import { isReal, Rich } from "@/lib/text";
import { DotLine } from "../DotLine";
import { DitherImage } from "../DitherImage";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

export function Experience() {
  const { experience } = portfolio;
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative px-5 py-28 sm:px-8 md:py-40">
      <SectionHeader id="experience" kicker="Experience" title={<>Real roles, <em className="text-[var(--text-muted)]">real</em> output.</>} />
      <div className="relative">
        <DotLine />
        <Reveal as="ol" className="flex flex-col gap-16">
          {experience.map((job) => (
            <li key={job.role + job.company} className="relative grid gap-4 pl-12 md:grid-cols-12 md:pl-0">
              <div className="label text-[var(--text-faint)] md:col-span-3 md:pr-10 md:text-right md:leading-7">
                <Rich>{`${job.start} – ${job.end}`}</Rich>
                <div className="mt-1">
                  <Rich>{job.type}</Rich> · <Rich>{job.location}</Rich>
                </div>
              </div>
              {/* node on the line: logo dithered, or a monogram */}
              <div className="absolute left-0 top-0 h-8 w-8 overflow-hidden border border-[var(--text-muted)] bg-[var(--bg)] md:left-[25%]">
                {job.logo ? (
                  <DitherImage src={job.logo} alt={`${job.company} logo`} cell={2} fit="contain" />
                ) : (
                  <span aria-hidden className="grid h-full w-full place-items-center font-[family-name:var(--font-mono)] text-xs">
                    {job.company.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="md:col-span-9 md:pl-16">
                <h3 className="display text-4xl md:text-5xl">
                  <Rich>{job.role}</Rich>
                </h3>
                <p className="mt-2 text-[var(--text-muted)]">
                  {isReal(job.companyUrl) ? (
                    <a href={job.companyUrl} target="_blank" rel="noopener" className="underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--text)]">
                      {job.company} ↗
                    </a>
                  ) : (
                    job.company
                  )}
                </p>
                <ul className="mt-5 flex max-w-2xl flex-col gap-2">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3">
                      <span aria-hidden className="mt-[0.7em] h-1 w-1 shrink-0 bg-[var(--text-muted)]" />
                      <span>
                        <Rich>{b}</Rich>
                      </span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tech">
                  {job.tech.map((t) => (
                    <li key={t} className="label border border-[var(--line)] px-2 py-1 text-[var(--text-muted)]">
                      <Rich>{t}</Rich>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
