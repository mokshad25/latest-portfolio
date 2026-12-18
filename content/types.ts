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
  bookingUrl?: string;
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

export interface Stat {
  value: string;
  label: string;
}

export interface Experience {
  role: string;
  company: string;
  companyUrl?: string;
  type: "Full-time" | "Internship" | "Part-time" | string;
  start: string;
  end: string;
  location: string;
  bullets: string[];
  tech: string[];
  /** Optional logo; a monogram is drawn when omitted */
  logo?: string;
}

export interface ProjectMedia {
  type: "image" | "video" | "diagram";
  src: string;
  alt: string;
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  featured: boolean;
  order: number;
  category: ProjectCategory[];
  role: string;
  problem: string;
  solution: string;
  metric: string;
  stack: string[];
  links: { live?: string; github?: string; caseStudy?: string; video?: string };
  media: ProjectMedia;
  /** Optional longer case-study body (paragraphs) for /projects/[slug] */
  caseStudy?: { heading: string; body: string }[];
}

export interface SkillItem {
  name: string;
  level?: "daily" | "familiar";
  /** Project slugs that use this skill — drives the skill graph */
  projects?: string[];
}

export interface SkillGroup {
  category: string;
  items: SkillItem[];
}

export interface AboutFacet {
  style: DitherStyle;
  label: string; // e.g. "AI"
  text: string;
}

export interface About {
  photo?: string;
  paragraphs: string[];
  facts: { label: string; value: string }[];
  currently?: { label: string; value: string }[];
  /** "One engineer, four ways" — one dither style per side of him */
  facets: AboutFacet[];
}

export interface Achievement {
  title: string;
  event: string;
  organiser: string;
  result: string;
  date: string;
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
  heroStats: Stat[];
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
