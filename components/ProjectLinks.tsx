import type { Project } from "@/content/types";
import { isReal, SHOW_MARKS } from "@/lib/text";

const LABELS: Record<keyof Project["links"], string> = { live: "Live", github: "GitHub", video: "Demo video", caseStudy: "Case study" };

/** Live / GitHub / Video links; a missing ("[TBD]") link renders as a dashed badge so it's obvious in review. */
export function ProjectLinks({ links, size = "md" }: { links: Project["links"]; size?: "sm" | "md" }) {
  const entries = (Object.keys(LABELS) as (keyof Project["links"])[]).filter((k) => k !== "caseStudy" && links[k] !== undefined && (SHOW_MARKS || isReal(links[k])));
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {entries.map((k) =>
        isReal(links[k]) ? (
          <li key={k}>
            <a href={links[k]} target="_blank" rel="noopener" className={`label link inline-flex min-h-11 items-center ${size === "sm" ? "text-[var(--text-muted)]" : ""}`}>
              {LABELS[k]}
            </a>
          </li>
        ) : (
          <li key={k}>
            <span className="tbd" title="Link missing: add it in content/portfolio.ts">
              {LABELS[k]} TBD
            </span>
          </li>
        )
      )}
    </ul>
  );
}
