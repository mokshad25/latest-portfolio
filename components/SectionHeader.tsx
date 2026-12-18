import { numeralFor } from "@/lib/sections";

export function SectionHeader({ id, kicker, title, intro }: { id: string; kicker: string; title: React.ReactNode; intro?: React.ReactNode }) {
  const n = numeralFor(id);
  return (
    <header className="mb-14 grid gap-6 md:mb-20 md:grid-cols-12">
      <p className="label text-[var(--text-faint)] md:col-span-3">
        {n ? <span className="text-[var(--text)]">{n}. </span> : null}
        {kicker}
      </p>
      <div className="md:col-span-9">
        <h2 id={`${id}-title`} className="display text-[clamp(2.6rem,6vw,6.5rem)]">
          {title}
        </h2>
        {intro ? <p className="mt-5 max-w-2xl text-[var(--text-muted)]">{intro}</p> : null}
      </div>
    </header>
  );
}
