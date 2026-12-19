import { portfolio } from "@/content/portfolio";
import { keep, Rich } from "@/lib/text";
import { AsciiPortrait } from "../AsciiPortrait";
import { Reveal } from "../Reveal";
import { SectionHeader } from "../SectionHeader";

export function About() {
  const { about, meta } = portfolio;
  return (
    <section data-ascii="portrait" id="about" aria-labelledby="about-title" className="relative pt-[var(--section-gap)]">
      <div data-ascii-box aria-hidden className="pointer-events-none absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(var(--section-gap)+var(--space-lg))] h-[10rem] opacity-35 md:left-auto md:right-[max(var(--gutter),calc(50%-720px+var(--gutter)))] md:top-[calc(var(--section-gap)+3.5rem)] md:h-[18rem] md:w-[34%]" />
      <div className="shell">
        <SectionHeader id="about" kicker="About" title={<>One engineer, <span>four</span> ways</>} />
        <div className="grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-[var(--space-2xl)] md:grid-cols-12">
          <div className="min-w-0 md:col-span-5">
            <div className="cut relative aspect-[4/5] w-full max-w-[440px] overflow-hidden" style={{ background: "var(--charcoal-800)" }}>
              <AsciiPortrait src="/about/portrait.jpg" alt={`Portrait of ${meta.name}`} />
            </div>
          </div>
          <div className="min-w-0 md:col-span-7">
            <Reveal className="flex flex-col gap-[var(--space-md)] text-[length:var(--text-lead)] leading-[1.55]">
              {about.paragraphs.map((p) => (
                <p key={p} className="max-w-[60ch]">
                  <Rich>{p}</Rich>
                </p>
              ))}
            </Reveal>
            <dl className="mt-[var(--space-2xl)] grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--line)] lg:grid-cols-3">
              {about.facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-1 bg-[var(--surface)] p-[var(--space-md)]">
                  <dt className="label text-[var(--text-muted)]">{f.label}</dt>
                  <dd className="m-0">
                    <Rich>{f.value}</Rich>
                  </dd>
                </div>
              ))}
            </dl>
            {about.currently?.length ? (
              <div className="mt-[var(--space-2xl)]">
                <h3 className="mb-[var(--space-md)] text-[length:var(--text-title)]">Currently</h3>
                <ul className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
                  {about.currently.filter((c) => keep(c.value)).map((c) => (
                    <li key={c.label} className="grid gap-1 py-[var(--space-md)] sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
                      <span className="label pt-0.5 text-[var(--text-muted)]">{c.label}</span>
                      <span>
                        <Rich>{c.value}</Rich>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
