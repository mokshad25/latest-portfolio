import { portfolio } from "@/content/portfolio";
import { plain } from "@/lib/text";
import ProjectsZoom, { type ZoomProject } from "../ProjectsZoom";

/** AI/ML first, then by `order`. */
export const sortProjects = <T extends { category: string[]; order: number }>(ps: T[]) =>
  [...ps].sort((a, b) => Number(b.category.includes("AI/ML")) - Number(a.category.includes("AI/ML")) || a.order - b.order);

/** Photographic covers for the zoom stage; projects without one fall back to their `media.src`. */
const COVERS: Record<string, string> = {
  "ai-detector": "/media/zoom/ai-detector.jpg",
  focuslens: "/media/zoom/focuslens.jpg",
  stockguard: "/media/zoom/stockguard.jpg",
  tremor: "/media/zoom/tremor.jpg",
  fakeshield: "/media/zoom/fakeshield.jpg",
  netarchitect: "/media/zoom/network.jpg",
};

/** Covers light enough that the hero title needs dark ink. */
const DARK_INK = new Set(["stockguard"]);

/** Work: a full-screen scroll zoom through the three flagship builds, ending on the grid of everything. */
export function Projects() {
  const all = sortProjects(portfolio.projects);
  const flagship = all.filter((p) => p.featured).slice(0, 3);
  const rest = all.filter((p) => !flagship.includes(p));

  const toZoom = (p: (typeof all)[number]): ZoomProject => ({
    slug: p.slug,
    name: plain(p.title),
    cover: COVERS[p.slug] ?? p.media.src,
    href: `/projects/${p.slug}`,
    darkInk: DARK_INK.has(p.slug),
  });

  return <ProjectsZoom main={flagship.map(toZoom)} rest={rest.map(toZoom)} />;
}
