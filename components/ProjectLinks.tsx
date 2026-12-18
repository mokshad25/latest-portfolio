import type { Project } from "@/content/types";
import { isReal } from "@/lib/text";

const LABELS: Record<keyof Project["links"], string> = { live: "Live", github: "GitHub", video: "Demo video", caseStudy: "Case study" };

/** Live / GitHub / Video links; a missing ("[TBD]") link renders as a dashed badge so it's obvious in review. */
export function ProjectLinks({ links, size = "md" }: { links: Project["links"]; size?: "sm" | "md" }) {
  const entries = (Object.keys(LABELS) as (keyof Project["links"])[]).filter((k) => k !== "caseStudy" && links[k] !== undefined);
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {entries.map((k) =>
        isReal(links[k]) ? (
          <li key={k}>
            <a href={links[k]} target="_blank" rel="noopener" className={`label underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--text)] hover:decoration-[var(--text)] ${size === "sm" ? "text-[var(--text-muted)]" : ""}`}>
              {LABELS[k]} ↗
            </a>
          </li>
        ) : (
          <li key={k}>
            <span className="tbd" title="Link missing — add it in content/portfolio.ts">
              {LABELS[k]} TBD
            </span>
          </li>
        )
      )}
    </ul>
  );
}
