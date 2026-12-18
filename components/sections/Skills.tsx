import { portfolio } from "@/content/portfolio";
import { SectionHeader } from "../SectionHeader";
import { SkillsView } from "../SkillsView";

export function Skills() {
  const { skills, projects } = portfolio;
  const titles = Object.fromEntries(projects.map((p) => [p.slug, p.title]));
  return (
    <section data-ascii="graph" id="skills" aria-labelledby="skills-title" className="relative pt-[var(--section-gap)]">
      <div data-ascii-box aria-hidden className="pointer-events-none absolute left-[var(--gutter)] right-[var(--gutter)] top-[calc(var(--section-gap)+var(--space-lg))] h-[10rem] opacity-35 md:left-auto md:right-[max(var(--gutter),calc(50%-720px+var(--gutter)))] md:top-[calc(var(--section-gap)+3.5rem)] md:h-[16.5rem] md:w-[34%] md:opacity-100" />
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
