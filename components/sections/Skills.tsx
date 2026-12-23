import { portfolio } from "@/content/portfolio";
import { SkillsView } from "../SkillsView";
import { orderedProjects } from "./Work";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section shell">
      <h2 id="skills-title" className="h-section" data-quake="0.4">What I build with, and where I used it</h2>
      <SkillsView groups={portfolio.skills} projects={orderedProjects.map((p) => ({ slug: p.slug, title: p.title }))} />
    </section>
  );
}
