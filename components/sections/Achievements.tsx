import { portfolio } from "@/content/portfolio";
import { isReal, Rich } from "@/lib/text";
import { CertificateList } from "../CertificateList";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

export function Achievements() {
  const { achievements, certificates } = portfolio;
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="relative pt-[var(--section-gap)]">
      <div className="shell">
        <SectionHeader id="achievements" numbered={false} kicker="Achievements & certificates" title={<>Built under <span>deadline.</span></>} />
        <Reveal as="ol" className="mb-[var(--space-3xl)] border-t border-[var(--line)]">
          {achievements.map((a) => (
            <li key={a.title} className="grid gap-x-[var(--gap-columns)] gap-y-1 border-b border-[var(--line)] py-[var(--space-lg)] md:grid-cols-12 md:items-baseline">
              <span className="label num text-[var(--text-muted)] md:col-span-2">
                <Rich>{a.date}</Rich>
              </span>
              <span className="block text-[length:var(--text-xl)] font-semibold leading-[1.2] tracking-[var(--tracking-display)] [font-family:var(--font-display)] md:col-span-5">
                {isReal(a.link) ? (
                  <a href={a.link} target="_blank" rel="noopener" className="link">
                    <Rich>{a.title}</Rich>
                  </a>
                ) : (
                  <Rich>{a.title}</Rich>
                )}
              </span>
              <span className="text-[var(--text-muted)] md:col-span-3">{a.organiser}</span>
              <span className="label md:col-span-2 md:text-right">
                <Rich>{a.result}</Rich>
              </span>
            </li>
          ))}
        </Reveal>
        <h3 className="mb-[var(--space-xl)] text-[length:var(--text-title)]">Certificates</h3>
        <CertificateList items={certificates} />
      </div>
    </section>
  );
}
