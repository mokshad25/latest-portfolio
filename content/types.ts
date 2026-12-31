/**
 * Content model for the portfolio template (Master prompt → Content data model).
 * Components only ever read from `portfolio` — never hard-code personal content.
 *
 * Any string may contain review markers like "[TBD]" or "[confirm]" — they render
 * as dashed badges so missing content is visible. Remove them before launch.
 */

export type SocialIcon = "github" | "linkedin" | "x" | "leetcode" | "email";
export type ProjectCategory = "AI/ML" | "Backend" | "Full-stack" | "Security";
export type DitherStyle = "ordered" | "halftone" | "stipple" | "glyph";

export interface Meta {
  name: string;
  /** Short monogram for the nav, e.g. "MK" */
  monogram: string;
  /** Small mono label above the headline (rendered with a ■ bullet) */
  label: string;
  /** Headline, split so the template can do two-tone + one italic word.
   *  Each part: `strong` = --text, otherwise --text-muted; `italic` = serif italic. */
  headline: { text: string; strong?: boolean; italic?: boolean }[];
  /** Plain-text headline for SEO / OG */
  headlinePlain: string;
  subline: string;
  /** Italic serif "human line" under the giant name */
  humanLine: string;
  /** Round magnetic CTA text */
  ctaRound: string;
  currentRole: string;
  location: string;
  email: string;
  resumeUrl: string;
  availability: string;
  siteUrl: string;
  ogImage?: string;
  description: string;
  lastUpdated: string; // ISO date, e.g. "2026-12-18"
  closingLine: string;
  /** Portrait image; omit for the procedural placeholder */
  portrait?: string;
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
  type: "Full-time" | "Internship" | "Part-time" | string;
  start?: string;
  end?: string;
  location?: string;
  bullets: string[];
  tech: string[];
  /** Optional logo; a monogram is drawn when omitted */
  logo?: string;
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
export type Figure = "incident" | "pipeline" | "comparison";

/** A demo recording: `loop` plays silently behind the header, `src` opens in front on click */
export interface DemoVideo {
  src: string;
  loop: string;
  poster: string;
  /** What the recording shows, for people who can't see it */
  description: string;
}

export interface Project {
  slug: string;
  title: string;
  /** One line: what it is */
  tagline: string;
  /** Flagships only: the one-line hook under the name */
  claim?: string;
  featured: boolean;
  order: number;
  category: ProjectCategory[];
  /** Who did what */
  role: string;
  problem: string;
  solution: string;
  /** Heading over `solution`; "What I built" when omitted */
  solutionTitle?: string;
  /** Measured or countable results, each checkable at `source` */
  facts?: Fact[];
  source?: { label: string; url: string };
  stack: string[];
  links: { live?: string; github?: string };
  shots?: Shot[];
  video?: DemoVideo;
  caseStudy?: { heading: string; body: string; figure?: Figure; shot?: number }[];
}

export interface SkillItem {
  name: string;
  level?: "daily" | "familiar";
  /** Shorter label for the skills ring (the full name is still shown in the Grid and on hover) */
  short?: string;
  /** Project slugs that use this skill — drives the skill graph */
  projects?: string[];
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export interface About {
  photo?: string;
  paragraphs: string[];
  facts: { label: string; value: string }[];
  currently?: { label: string; value: string }[];
}

export interface Achievement {
  title: string;
  event: string;
  organiser: string;
  result?: string;
  date?: string;
  link?: string;
}

export interface Certificate {
  title: string;
  issuer: string;
  issuerLogo?: string;
  date: string;
  verifyUrl?: string;
  featured: boolean;
}

export interface Portfolio {
  meta: Meta;
  socials: Social[];
  experience: Experience[];
  projects: Project[];
  skills: SkillGroup[];
  about: About;
  achievements: Achievement[];
  certificates: Certificate[];
  sections: {
    experience: boolean;
    projects: boolean;
    skills: boolean;
    about: boolean;
    certificates: boolean;
    connect: boolean;
  };
  /** Hidden Ctrl+K terminal */
  terminal: { enabled: boolean; flag: string; hint: string };
}
