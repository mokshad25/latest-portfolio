"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { portfolio } from "@/content/portfolio";
import { NAV_SECTIONS } from "@/lib/sections";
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
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color] duration-300 ${
        scrolled ? "border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_82%,transparent)] backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <a href="#main" className="label sr-only z-50 bg-[var(--invert-bg)] px-3 py-2 text-[var(--invert-text)] focus:not-sr-only focus:absolute focus:left-4 focus:top-3">
        Skip to content
      </a>
      <nav aria-label="Primary" className="mx-auto flex h-16 items-center gap-6 pl-5 pr-16 sm:pl-8 sm:pr-20">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${meta.name} — home`}>
          <span className="grid h-8 w-8 place-items-center border border-[var(--text)] font-[family-name:var(--font-mono)] text-[12px] transition-colors group-hover:bg-[var(--invert-bg)] group-hover:text-[var(--invert-text)]">
            {meta.monogram}
          </span>
          <span className="label hidden whitespace-nowrap text-[var(--text-muted)] xl:inline">{meta.name}</span>
        </Link>

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <Magnetic strength={6} radius={40}>
                <a href={href(l.id)} className="label block whitespace-nowrap px-3 py-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                  <span data-magnetic-inner className="inline-block">
                    <span className="text-[var(--text-faint)]">{l.numeral}.</span> {l.label}
                  </span>
                </a>
              </Magnetic>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <a href={meta.resumeUrl} target="_blank" rel="noopener" className="label hidden px-2 py-2 text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text)] hover:underline sm:block">
            Resume
          </a>
          <Magnetic strength={8}>
            <a
              href={href("contact")}
              className="label group hidden items-center border border-[var(--text)] text-[var(--text)] transition-colors hover:bg-[var(--invert-bg)] hover:text-[var(--invert-text)] sm:flex"
            >
              <span data-magnetic-inner className="whitespace-nowrap px-3 py-2">Let&apos;s talk</span>
              <span className="grid h-[34px] w-[34px] place-items-center bg-[var(--invert-bg)] text-[var(--invert-text)]" aria-hidden>
                ↗
              </span>
            </a>
          </Magnetic>
          <button
            type="button"
            className="label border border-[var(--line)] px-3 py-2 lg:hidden"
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
        <div id="mobile-menu" className="fixed inset-0 top-16 z-40 flex flex-col bg-[var(--bg)] px-6 pb-10 pt-8 lg:hidden">
          <ul className="flex flex-col gap-2">
            {links.map((l) => (
              <li key={l.id}>
                <a href={href(l.id)} onClick={() => setOpen(false)} className="display block py-2 text-5xl">
                  <span className="label mr-3 align-middle text-[var(--text-faint)]">{l.numeral}.</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3">
            <a href={meta.resumeUrl} target="_blank" rel="noopener" className="label border border-[var(--text)] px-4 py-3">
              Resume ↗
            </a>
            <button type="button" className="label border border-[var(--line)] px-4 py-3" onClick={() => setRecruiter(!recruiter)} aria-pressed={recruiter}>
              Recruiter mode: {recruiter ? "On" : "Off"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
