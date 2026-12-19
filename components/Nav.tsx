"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { NAV_SECTIONS } from "@/lib/sections";
import { getLenis, pauseLenis, resumeLenis, scrollToTarget } from "@/lib/lenis";
import { LightSwitch } from "./LightSwitch";
import { Magnetic } from "./Magnetic";
import { useSite } from "./SiteProvider";

export function Nav() {
  const { meta } = portfolio;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const { recruiter, setRecruiter } = useSite();
  const links = NAV_SECTIONS;
  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  useEffect(() => {
    const on = () => setScrolled(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (open) {
      pauseLenis("nav-menu");
      if (!getLenis()) document.body.style.overflow = "hidden";
    } else {
      resumeLenis("nav-menu");
      document.body.style.overflow = "";
    }
    return () => {
      resumeLenis("nav-menu");
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      data-iris-chrome
      className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] border-b bg-[var(--bg)] transition-[border-color] duration-[var(--dur-short)] ${
        scrolled ? "border-[var(--line)]" : "border-transparent"
      }`}
    >
      <a
        href="#main"
        className="label sr-only z-50 rounded-[var(--radius-input)] bg-[var(--invert-bg)] px-3 py-2 text-[var(--invert-text)] focus:not-sr-only focus:absolute focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="mx-auto flex h-full max-w-[var(--container)] items-center gap-6 pl-[var(--gutter)] pr-[max(var(--gutter),76px)] lg:pr-[var(--gutter)]"
      >
        <Link
          href="/#top"
          scroll={false}
          onClick={(e) => {
            // On the home page, "home" is the fully opened hero, not the line before it
            if (!home) return;
            e.preventDefault();
            scrollToTarget("#top");
          }}
          className="group flex shrink-0 items-center gap-3" aria-label={`${meta.name} — home`}>
          <span data-header-mark className="grid h-9 w-9 place-items-center rounded-[var(--radius-input)] border border-[var(--line-2)] font-[family-name:var(--font-display)] text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-[var(--dur-short)] group-hover:border-[var(--text)] group-hover:bg-[var(--invert-bg)] group-hover:text-[var(--invert-text)]">
            {meta.monogram}
          </span>
          <span data-header-name className="label hidden whitespace-nowrap text-[var(--text)] xl:inline">{meta.name}</span>
        </Link>

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <Magnetic strength={6} radius={40}>
                <a
                  href={href(l.id)}
                  className="label flex min-h-11 items-center whitespace-nowrap rounded-[var(--radius-input)] px-3 text-[var(--text-muted)] transition-colors duration-[var(--dur-short)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
                >
                  <span data-magnetic-inner className="inline-flex items-baseline gap-1.5">
                    <span className="num text-[var(--text-faint)]">{l.numeral}.</span> {l.label}
                  </span>
                </a>
              </Magnetic>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a
            href={meta.resumeUrl}
            target="_blank"
            rel="noopener"
            className="label link hidden min-h-11 items-center px-3 text-[var(--text-muted)] sm:flex"
          >
            Resume
          </a>
          <Magnetic strength={8}>
            <a href={href("contact")} className="key key--sm hidden sm:inline-flex">
              <span data-magnetic-inner className="inline-block">Let&apos;s talk</span>
            </a>
          </Magnetic>
          <button
            type="button"
            className="key key--sm lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
      <LightSwitch />

      {open && (
        <div
          id="mobile-menu"
          data-lenis-prevent
          className="fixed inset-0 top-[var(--nav-h)] z-40 flex flex-col overflow-y-auto overscroll-contain border-t border-[var(--line)] bg-[var(--bg)] px-[var(--gutter)] pb-10 pt-6 lg:hidden"
        >
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.id} className="border-b border-[var(--line)]">
                <a
                  href={href(l.id)}
                  onClick={() => setOpen(false)}
                  className="display flex items-baseline gap-4 py-4 text-[length:var(--text-3xl)] transition-colors duration-[var(--dur-short)] hover:text-[var(--text-muted)]"
                >
                  <span className="label num w-8 text-[var(--text-faint)]">{l.numeral}.</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3">
            <a href={meta.resumeUrl} target="_blank" rel="noopener" className="key">
              Resume
            </a>
            <button type="button" className="key" onClick={() => setRecruiter(!recruiter)} aria-pressed={recruiter}>
              Recruiter mode: {recruiter ? "On" : "Off"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
