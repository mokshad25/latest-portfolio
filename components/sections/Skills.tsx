import { portfolio } from "@/content/portfolio";
import { SectionHeader } from "../SectionHeader";
import { SkillsView } from "../SkillsView";

export function Skills() {
  const { skills, projects } = portfolio;
  const titles = Object.fromEntries(projects.map((p) => [p.slug, p.title]));
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative pt-[var(--section-gap)]">
      <div className="shell">
        <SectionHeader
          id="skills"
          kicker="Skills"
          title={<>Depth in AI, <span>range</span> around it.</>}
          intro="Grouped by what they're for. Hover or tap a skill to see where it was used."
        />
        <SkillsView groups={skills} projects={projects.map((p) => ({ slug: p.slug, title: p.title }))} titles={titles} />
      </div>
    </section>
  );
}
