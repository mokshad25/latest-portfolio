import { portfolio } from "@/content/portfolio";
import { Intro } from "@/components/Intro";
import { ProgressRail } from "@/components/ProgressRail";
import { Hero } from "@/components/sections/Hero";
import { Experience } from "@/components/sections/Experience";
import { Projects } from "@/components/sections/Projects";
import { Skills } from "@/components/sections/Skills";
import { About } from "@/components/sections/About";
import { Achievements } from "@/components/sections/Achievements";
import { Connect } from "@/components/sections/Connect";

/** Section order is fixed by the spec (proof before story); visibility comes from `portfolio.sections`. */
export default function Home() {
  const s = portfolio.sections;
  return (
    <>
      <Intro />
      <ProgressRail />
      <Hero />
      {s.experience && <Experience />}
      {s.projects && <Projects />}
      {s.skills && <Skills />}
      {s.about && <About />}
      {s.certificates && <Achievements />}
      {s.connect && <Connect />}
    </>
  );
}
