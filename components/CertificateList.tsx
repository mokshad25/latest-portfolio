"use client";

import { useState } from "react";
import type { Certificate } from "@/content/types";
import { isReal, Rich } from "@/lib/text";

export function CertificateList({ items }: { items: Certificate[] }) {
  const [all, setAll] = useState(false);
  const featured = items.filter((c) => c.featured).slice(0, 6);
  const shown = all ? items : featured.length ? featured : items.slice(0, 6);
  return (
    <>
      <ul className="grid gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.title} className="flex gap-4 bg-[var(--bg)] p-5">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden border border-[var(--line)] font-[family-name:var(--font-mono)] text-xs">
              {c.issuerLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.issuerLogo} alt="" className="h-full w-full object-contain grayscale" />
              ) : (
                c.issuer.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()
              )}
            </span>
            <div className="min-w-0">
              <p className="leading-snug">
                <Rich>{c.title}</Rich>
              </p>
              <p className="label mt-1 text-[var(--text-faint)]">
                {c.issuer} · <Rich>{c.date}</Rich>
              </p>
              <p className="mt-2">
                {isReal(c.verifyUrl) ? (
                  <a href={c.verifyUrl} target="_blank" rel="noopener" className="label underline underline-offset-4 hover:text-[var(--text)]">
                    Verify ↗
                  </a>
                ) : (
                  <span className="tbd">verify link TBD</span>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {items.length > shown.length || all ? (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className="label mt-6 border border-[var(--line)] px-4 py-2 hover:border-[var(--text)]">
          {all ? "Show fewer" : `Show all (${items.length})`}
        </button>
      ) : null}
    </>
  );
}
