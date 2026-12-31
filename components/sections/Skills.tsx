import { portfolio } from "@/content/portfolio";
import { SectionHeader } from "../SectionHeader";
import { SkillsView } from "../SkillsView";

/** Projects without a page that the skills still name. Shown as plain text, never linked. */
const UNLINKED = [
  { slug: "job-platform", title: "Campus Job Platform" },
  { slug: "ai-study-planner", title: "AI Study Planner" },
  { slug: "club-blog", title: "Club Blog" },
];

export function Skills() {
  const { skills } = portfolio;
  const projects = [...portfolio.projects.map((p) => ({ slug: p.slug, title: p.title })), ...UNLINKED];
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
        <SkillsView groups={skills} projects={projects} titles={titles} unlinked={UNLINKED.map((p) => p.slug)} />
      </div>
    </section>
  );
}
