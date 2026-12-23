import { portfolio } from "@/content/portfolio";
import { SITE_URL } from "@/lib/site";
import { Opening } from "@/components/Opening";
import { Rail } from "@/components/trace/Rail";
import { Hero } from "@/components/sections/Hero";
import { Work } from "@/components/sections/Work";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { About } from "@/components/sections/About";
import { Achievements } from "@/components/sections/Achievements";
import { Contact } from "@/components/sections/Contact";

const { meta, socials } = portfolio;
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: meta.name,
  url: SITE_URL,
  email: meta.email,
  jobTitle: "AI Team Lead",
  worksFor: { "@type": "Organization", name: "icebrkr" },
  affiliation: { "@type": "CollegeOrUniversity", name: "SRM Institute of Science and Technology" },
  sameAs: socials.filter((x) => x.icon !== "email").map((x) => x.url),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Opening text={meta.opening} at={5}>
        <Hero />
      </Opening>
      <div className="relative mx-auto max-w-[var(--container)]">
        <Rail />
        <Work />
        <Experience />
        <Skills />
        <About />
        <Achievements />
        <Contact />
      </div>
    </>
  );
}
