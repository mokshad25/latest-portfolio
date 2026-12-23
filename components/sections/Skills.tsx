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
          title={<><span className="pixel">Mostly AI,</span> with the backend to ship it</>}
          intro="Grouped by what they're for, each linked to the projects that used it."
        />
        <SkillsView groups={skills} projects={projects.map((p) => ({ slug: p.slug, title: p.title }))} titles={titles} />
      </div>
    </section>
  );
}
