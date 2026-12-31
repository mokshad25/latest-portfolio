import { portfolio } from "@/content/portfolio";
import ProjectsZoom, { type ZoomProject } from "../ProjectsZoom";

/** Case study order ("Next project"). */
export const orderedProjects = [...portfolio.projects].sort((a, b) => a.order - b.order);

/** The zoom tour: the first three are dived into, the rest fill the grid around them, nearest first. */
const TOUR = ["tremor", "screenforge", "fakeshield"];
const COVERS: Record<string, string> = {
  tremor: "/work/tremor-landing.webp",
  screenforge: "/work/screenforge-alarm.webp",
  fakeshield: "/media/zoom/fakeshield.jpg",
  "driver-mirror-ai": "/media/driver-mirror-ai.svg",
  focuslens: "/media/zoom/focuslens.jpg",
  "ai-study-planner": "/media/ai-study-planner.svg",
  stockguard: "/media/zoom/stockguard.jpg",
  "securecorp-dashboard": "/media/securecorp-dashboard.svg",
  "job-platform": "/media/job-platform.svg",
  "club-blog": "/media/club-blog.svg",
  netarchitect: "/media/zoom/network.jpg",
};
/** Covers light enough to need a dark title. */
const LIGHT_COVERS = ["tremor"];

const tiles: ZoomProject[] = Object.entries(COVERS).flatMap(([slug, cover]) => {
  const p = portfolio.projects.find((x) => x.slug === slug);
  return p ? [{ slug, name: p.title, cover, href: `/projects/${slug}`, darkInk: LIGHT_COVERS.includes(slug) }] : [];
});
const main = tiles.filter((t) => TOUR.includes(t.slug));
const rest = tiles.filter((t) => !TOUR.includes(t.slug));

/** Work: a full-screen scroll zoom through three builds, ending on the grid of everything. */
export function Projects() {
  return <ProjectsZoom main={main} rest={rest} />;
}
