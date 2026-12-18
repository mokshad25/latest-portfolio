"use client";

import { useState } from "react";
import type { AboutFacet } from "@/content/types";
import { DitherImage } from "./DitherImage";

/** "One engineer, four ways": each dither style maps to one side of him. */
export function AboutFacets({ facets, photo, alt }: { facets: AboutFacet[]; photo: string; alt: string }) {
  const [i, setI] = useState(0);
  const f = facets[i];
  return (
    <div>
      <div className="relative aspect-[4/5] w-full max-w-[420px] border border-[var(--line)] bg-[var(--surface)]">
        <DitherImage key={f.style} src={photo} alt={alt} style={f.style} cell={f.style === "glyph" ? 7 : 4} fit="contain" />
        <span className="label absolute left-3 top-3 text-[var(--text-faint)]">{f.style} dither</span>
      </div>
      <div role="tablist" aria-label="One engineer, four ways" className="mt-5 grid max-w-[420px] grid-cols-4 gap-px border border-[var(--line)] bg-[var(--line)]">
        {facets.map((x, k) => (
          <button
            key={x.label}
            role="tab"
            aria-selected={k === i}
            aria-controls="facet-panel"
            id={`facet-${k}`}
            type="button"
            onClick={() => setI(k)}
            className={`label px-2 py-3 transition-colors ${k === i ? "bg-[var(--invert-bg)] text-[var(--invert-text)]" : "bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <p id="facet-panel" role="tabpanel" aria-labelledby={`facet-${i}`} className="display mt-5 min-h-[4.5em] max-w-[420px] text-2xl italic text-[var(--text-muted)]">
        {f.text}
      </p>
    </div>
  );
}
