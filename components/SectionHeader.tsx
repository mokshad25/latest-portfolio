import { numeralFor } from "@/lib/sections";

/**
 * Section head: a hairline carrying the section's folio (numeral + name) at the right,
 * the heading on eight columns and one lead line beneath it.
 */
export function SectionHeader({
  id,
  kicker,
  title,
  intro,
  numbered = true,
  titleId,
}: {
  id: string;
  kicker: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  numbered?: boolean;
  titleId?: string;
}) {
  const n = numbered ? numeralFor(id) : undefined;
  return (
    <header className="mb-[var(--space-2xl)] grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-[var(--space-md)] border-t border-[var(--line)] pt-[var(--space-lg)] md:grid-cols-12">
      <h2 id={titleId ?? `${id}-title`} className="max-w-[18ch] text-[length:var(--text-section)] md:col-span-8">
        {title}
      </h2>
      <p className="label order-first text-[var(--text-muted)] md:order-none md:col-span-4 md:pt-2 md:text-right">
        {n ? <span className="num text-[var(--text)]">{n}. </span> : null}
        {kicker}
      </p>
      {intro ? <p className="lead max-w-[48ch] text-[var(--text-muted)] md:col-span-6">{intro}</p> : null}
    </header>
  );
}
