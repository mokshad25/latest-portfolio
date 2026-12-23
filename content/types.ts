/**
 * Content model. Components only read from `portfolio`, so personal content lives in one file.
 */
export type SocialIcon = "github" | "linkedin" | "email";
export type ProjectCategory = "AI/ML" | "Backend" | "Full-stack" | "Security";

export interface Meta {
  name: string;
  headline: string;
  subline: string;
  /** The line the site opens on */
  opening: string;
  location: string;
  email: string;
  availability: string;
  description: string;
  lastUpdated: string;
  closingLine: string;
}

export interface Social {
  label: string;
  url: string;
  icon: SocialIcon;
}

export interface Experience {
  role: string;
  company: string;
  companyUrl?: string;
  type: string;
  start?: string;
  end?: string;
  location?: string;
  bullets: string[];
  tech: string[];
}

export interface Fact {
  value: string;
  label: string;
}

export interface Shot {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

/** A plotted figure inside a case study */
export type Figure = "incident";

export interface Project {
  slug: string;
  title: string;
  /** One line: what it is */
  tagline: string;
  /** Flagships only: the claim the spread leads with */
  claim?: string;
  featured: boolean;
  order: number;
  category: ProjectCategory[];
  /** Who did what */
  role: string;
  problem: string;
  solution: string;
  /** Measured or countable results, each checkable at `source` */
  facts?: Fact[];
  source?: { label: string; url: string };
  stack: string[];
  links: { live?: string; github?: string };
  shots?: Shot[];
  caseStudy?: { heading: string; body: string; figure?: Figure; shot?: number }[];
}

export interface SkillItem {
  name: string;
  /** Shorter label for the ring */
  short?: string;
  /** Slugs of the projects that used it */
  projects?: string[];
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export interface Portfolio {
  meta: Meta;
  socials: Social[];
  experience: Experience[];
  projects: Project[];
  skills: SkillGroup[];
  about: { paragraphs: string[]; facts: { label: string; value: string }[] };
  achievements: { title: string; organiser: string; result?: string; date?: string; project?: string }[];
  certificates: { title: string; issuer: string; date: string }[];
}
