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
    <footer className="relative z-10 border-t border-[var(--line)] px-5 py-10 sm:px-8">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="display text-3xl">{meta.name}</p>
          <p className="label mt-2 text-[var(--text-faint)]">
            © {year} · Built with Next.js, GSAP, Lenis &amp; d3-force · Last updated {updated}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target={s.icon === "email" ? undefined : "_blank"}
              rel="noopener"
              aria-label={s.label}
              className="grid h-10 w-10 place-items-center border border-[var(--line)] text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)]"
            >
              <Icon name={s.icon} className="h-4 w-4" />
            </a>
          ))}
          <button
            type="button"
            onClick={() => setRecruiter(!recruiter)}
            aria-pressed={recruiter}
            className="label border border-[var(--line)] px-3 py-2.5 text-[var(--text-muted)] transition-colors hover:border-[var(--text)] hover:text-[var(--text)]"
          >
            Recruiter mode: {recruiter ? "On" : "Off"}
          </button>
          {portfolio.terminal.enabled && (
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="label hidden px-2 py-2.5 text-[var(--text-faint)] hover:text-[var(--text)] md:block"
            >
              <kbd>Ctrl</kbd>+<kbd>K</kbd>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
