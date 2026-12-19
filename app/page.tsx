import { portfolio } from "@/content/portfolio";
import { ProgressRail } from "@/components/ProgressRail";
import { IrisScroll } from "@/components/ui/iris-scroll";
import { AsciiHero } from "@/components/hero/ascii-hero";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { About } from "@/components/sections/About";
import { Achievements } from "@/components/sections/Achievements";
import { Connect } from "@/components/sections/Connect";
import { AsciiSwarm } from "@/components/ascii/ascii-swarm";
import { AsciiField } from "@/components/ui/ascii-field";

/** Section order is fixed by the spec (proof before story); visibility comes from `portfolio.sections`. */
export default function Home() {
  const s = portfolio.sections;
  return (
    <>
      <ProgressRail />
      <AsciiSwarm portrait={portfolio.about.photo ?? portfolio.meta.portrait} />
      <IrisScroll
        text="Big systems are just small decisions, made well."
        at={5}
        length={2}
        ground="var(--bg)"
        ink="var(--text)"
        weight={500}
        reveal={<AsciiHero />}
        homeExtra="calc(-1 * (var(--nav-h) + var(--space-lg)))"
        backdrop={<AsciiField />}
      />
      {s.experience && <Experience />}
      {s.projects && <Projects />}
      {s.skills && <Skills />}
      {s.about && <About />}
      {s.certificates && <Achievements />}
      {s.connect && <Connect />}
    </>
  );
}
