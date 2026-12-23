/** Section head: a hairline, a short mono label, the heading, and at most one lead line beneath it. */
export function SectionHeader({ id, kicker, title, intro, titleId }: { id: string; kicker: string; title: React.ReactNode; intro?: React.ReactNode; titleId?: string }) {
  return (
    <header className="mb-[var(--space-2xl)] grid gap-[var(--space-lg)] border-t border-[var(--line-2)] pt-[var(--space-lg)]">
      <p className="kicker">{kicker}</p>
      <h2 id={titleId ?? `${id}-title`} className="max-w-[16ch] text-[length:var(--text-section)]">
        {title}
      </h2>
      {intro ? <p className="lead max-w-[48ch]">{intro}</p> : null}
    </header>
  );
}
