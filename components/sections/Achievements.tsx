import { portfolio } from "@/content/portfolio";
import { isReal, Rich } from "@/lib/text";
import { CertificateList } from "../CertificateList";
import { Reveal } from "../Reveal";

export function Achievements() {
  const { achievements, certificates } = portfolio;
  return (
    <section id="achievements" aria-labelledby="achievements-title" className="relative px-5 py-28 sm:px-8 md:py-32">
      <div className="mb-12 grid gap-6 md:grid-cols-12">
        <p className="label text-[var(--text-faint)] md:col-span-3">Achievements &amp; certificates</p>
        <h2 id="achievements-title" className="display text-[clamp(2.4rem,5vw,5rem)] md:col-span-9">
          Built under <em className="text-[var(--text-muted)]">deadline.</em>
        </h2>
      </div>
      <Reveal as="ol" className="mb-16 border-t border-[var(--line)]">
        {achievements.map((a) => (
          <li key={a.title} className="grid gap-2 border-b border-[var(--line)] py-6 md:grid-cols-12 md:items-baseline">
            <span className="label text-[var(--text-faint)] md:col-span-3">
              <Rich>{a.date}</Rich>
            </span>
            <span className="display text-3xl md:col-span-5">
              {isReal(a.link) ? (
                <a href={a.link} target="_blank" rel="noopener" className="hover:underline">
                  <Rich>{a.title}</Rich> ↗
                </a>
              ) : (
                <Rich>{a.title}</Rich>
              )}
            </span>
            <span className="text-[var(--text-muted)] md:col-span-2">{a.organiser}</span>
            <span className="label md:col-span-2 md:text-right">
              <Rich>{a.result}</Rich>
            </span>
          </li>
        ))}
      </Reveal>
      <h3 className="label mb-6 text-[var(--text-faint)]">Certificates</h3>
      <CertificateList items={certificates} />
    </section>
  );
}
