import { portfolio } from "@/content/portfolio";
import { isReal, Rich } from "@/lib/text";
import { numeralFor } from "@/lib/sections";
import { CopyEmail } from "../CopyEmail";
import { GlyphName } from "../GlyphName";
import { Icon } from "../Icons";
import { Magnetic } from "../Magnetic";

export function Connect() {
  const { meta, socials } = portfolio;
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 md:pt-40">
      <p className="label text-[var(--text-faint)]">
        <span className="text-[var(--text)]">{numeralFor("contact")}. </span>Connect
      </p>
      <h2 id="contact-title" className="display mt-6 max-w-5xl text-[clamp(2.6rem,7vw,7.5rem)] text-[var(--text-muted)]">
        <Rich>{meta.closingLine}</Rich>
      </h2>
      <div className="mt-12">
        <CopyEmail email={meta.email} />
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-3">
        {socials
          .filter((s) => s.icon !== "email")
          .map((s) => (
            <Magnetic key={s.label}>
              <a href={s.url} target="_blank" rel="noopener" className="label flex items-center gap-2 border border-[var(--line)] px-4 py-3 transition-colors hover:border-[var(--text)]">
                <Icon name={s.icon} className="h-4 w-4" />
                <span data-magnetic-inner>{s.label} ↗</span>
              </a>
            </Magnetic>
          ))}
        <Magnetic>
          <a href={meta.resumeUrl} download className="label flex items-center gap-2 border border-[var(--line)] px-4 py-3 transition-colors hover:border-[var(--text)]">
            <span data-magnetic-inner>Download resume ↓</span>
          </a>
        </Magnetic>
        {isReal(meta.bookingUrl) ? (
          <Magnetic>
            <a href={meta.bookingUrl} target="_blank" rel="noopener" className="label flex items-center gap-2 bg-[var(--invert-bg)] px-4 py-3 text-[var(--invert-text)]">
              <span data-magnetic-inner>Book a 15-min call ↗</span>
            </a>
          </Magnetic>
        ) : null}
      </div>
      <p className="mt-8 flex items-center gap-3 text-[var(--text-muted)]">
        <span aria-hidden className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping bg-[var(--text)] opacity-50" />
          <span className="relative inline-flex h-2 w-2 bg-[var(--text)]" />
        </span>
        <Rich>{meta.availability}</Rich>
      </p>
      <div className="mt-20">
        <GlyphName text={meta.name.toUpperCase()} />
      </div>
    </section>
  );
}
