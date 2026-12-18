import { portfolio } from "@/content/portfolio";
import { SectionHeader } from "../SectionHeader";
import { SkillGraph } from "../SkillGraph";
import { SkillsPour } from "../SkillsPour";

export function Skills() {
  const { skills, projects } = portfolio;
  const titles = Object.fromEntries(projects.map((p) => [p.slug, p.title]));
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative px-5 py-28 sm:px-8 md:py-40">
      <SectionHeader
        id="skills"
        kicker="Skills"
        title={<>Depth in AI, <em className="text-[var(--text-muted)]">range</em> around it.</>}
        intro="Grouped by what they're for. Hover or tap a skill to see where it was used."
      />
      <SkillsPour groups={skills} titles={titles} />
      <SkillGraph groups={skills} projects={projects.map((p) => ({ slug: p.slug, title: p.title }))} />
    </section>
  );
}
