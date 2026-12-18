"use client";

import { portfolio } from "@/content/portfolio";
import { Icon } from "./Icons";
import { useSite } from "./SiteProvider";

export function Footer() {
  const { meta, socials } = portfolio;
  const { recruiter, setRecruiter, setTerminalOpen } = useSite();
  const year = meta.lastUpdated.slice(0, 4);
  const updated = new Date(meta.lastUpdated + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <footer className="relative z-10 border-t border-[var(--line)] py-[var(--space-2xl)]">
      <div className="shell grid grid-cols-1 gap-[var(--space-xl)] md:grid-cols-12 md:items-end md:gap-x-[var(--gap-columns)]">
        <div className="md:col-span-7">
          <p className="display text-[length:var(--text-2xl)]">{meta.name}</p>
          <p className="label mt-[var(--space-sm)] flex flex-wrap gap-x-4 gap-y-1 text-[var(--text-muted)]">
            <span>© {year}</span>
            <span>Built with Next.js, GSAP, Lenis &amp; d3-force</span>
            <span>Last updated {updated}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:col-span-5 md:justify-end">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target={s.icon === "email" ? undefined : "_blank"}
              rel="noopener"
              aria-label={s.label}
              className="grid h-11 w-11 place-items-center rounded-[var(--radius-input)] border border-[var(--line)] text-[var(--text-muted)] transition-colors duration-[var(--dur-short)] hover:border-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <Icon name={s.icon} className="h-4 w-4" />
            </a>
          ))}
          <button type="button" onClick={() => setRecruiter(!recruiter)} aria-pressed={recruiter} className="key key--sm min-h-11">
            Recruiter mode: {recruiter ? "On" : "Off"}
          </button>
          {portfolio.terminal.enabled && (
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="label hidden min-h-11 items-center gap-1 px-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text)] md:inline-flex"
            >
              <kbd className="rounded-[4px] border border-[var(--line-2)] px-1.5 py-0.5 font-[inherit]">Ctrl</kbd>+<kbd className="rounded-[4px] border border-[var(--line-2)] px-1.5 py-0.5 font-[inherit]">K</kbd>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
