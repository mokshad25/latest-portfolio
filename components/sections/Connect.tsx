import { portfolio } from "@/content/portfolio";
import { isReal, Rich } from "@/lib/text";
import { CopyEmail } from "../CopyEmail";
import { GlyphName } from "../GlyphName";
import { Icon } from "../Icons";
import { Magnetic } from "../Magnetic";
import { SectionHeader } from "../SectionHeader";

export function Connect() {
  const { meta, socials } = portfolio;
  return (
    <section data-ascii="contact" id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pb-[var(--space-2xl)] pt-[var(--section-gap)]">
      <div data-ascii-box aria-hidden className="pointer-events-none absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(var(--section-gap)+var(--space-lg))] h-[10rem] opacity-35 md:left-auto md:right-[max(var(--gutter),calc(50%-720px+var(--gutter)))] md:top-[calc(var(--section-gap)+3.5rem)] md:h-[9rem] md:w-[34%] md:opacity-100" />
      <div className="shell">
        <SectionHeader id="contact" kicker="Connect" title={<Rich>{meta.closingLine}</Rich>} />
        <CopyEmail email={meta.email} />
        <div className="mt-[var(--space-xl)] flex flex-wrap items-center gap-3">
          {socials
            .filter((s) => s.icon !== "email")
            .map((s) => (
              <Magnetic key={s.label}>
                <a href={s.url} target="_blank" rel="noopener" className="key">
                  <Icon name={s.icon} className="h-4 w-4" />
                  <span data-magnetic-inner>{s.label}</span>
                </a>
              </Magnetic>
            ))}
          <Magnetic>
            <a href={meta.resumeUrl} download className="key">
              <span data-magnetic-inner>Download resume</span>
            </a>
          </Magnetic>
          {isReal(meta.bookingUrl) ? (
            <Magnetic>
              <a href={meta.bookingUrl} target="_blank" rel="noopener" className="key key--primary">
                <span data-magnetic-inner>Book a 15-min call</span>
              </a>
            </Magnetic>
          ) : null}
        </div>
        <p className="mt-[var(--space-xl)] flex items-center gap-3 text-[var(--text-muted)]">
          <span aria-hidden className="inline-flex h-2 w-2 shrink-0 rounded-full bg-[var(--text)]" />
          <Rich>{meta.availability}</Rich>
        </p>
        <div className="mt-[var(--space-3xl)]">
          <GlyphName text={meta.name.toUpperCase()} />
        </div>
      </div>
    </section>
  );
}
