"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Certificate } from "@/content/types";
import { getLenis } from "@/lib/lenis";
import { isReal, Rich, SHOW_MARKS } from "@/lib/text";

export function CertificateList({ items }: { items: Certificate[] }) {
  const [all, setAll] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      getLenis()?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [all]);
  const featured = items.filter((c) => c.featured).slice(0, 6);
  const shown = all ? items : featured.length ? featured : items.slice(0, 6);
  return (
    <>
      <ul className={`grid grid-cols-1 gap-[var(--space-md)] sm:grid-cols-2 ${shown.length >= 3 ? "lg:grid-cols-3" : ""}`}>
        {shown.map((c) => (
          <li key={c.title} className="flex min-w-0 gap-[var(--space-md)] rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] p-[var(--space-lg)]">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-input)] border border-[var(--line)] bg-[var(--bg)] font-[family-name:var(--font-display)] text-xs font-semibold">
              {c.issuerLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.issuerLogo} alt="" className="h-full w-full object-contain grayscale" />
              ) : (
                c.issuer.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="font-medium leading-snug">
                <Rich>{c.title}</Rich>
              </p>
              <p className="label mt-1 flex flex-wrap gap-x-3 text-[var(--text-muted)]">
                <span>{c.issuer}</span>
                <span className="num"><Rich>{c.date}</Rich></span>
              </p>
              <p className="mt-auto pt-[var(--space-sm)]">
                {isReal(c.verifyUrl) ? (
                  <a href={c.verifyUrl} target="_blank" rel="noopener" className="label link inline-flex min-h-11 items-center">
                    Verify
                  </a>
                ) : SHOW_MARKS ? (
                  <span className="tbd">verify link TBD</span>
                ) : null}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {items.length > shown.length || all ? (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className="key mt-[var(--space-xl)]">
          {all ? "Show fewer" : `Show all (${items.length})`}
        </button>
      ) : null}
    </>
  );
}
