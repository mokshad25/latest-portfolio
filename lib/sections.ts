import { portfolio } from "@/content/portfolio";

/** Sections shown in the nav, in page order. */
const ALL = [
  { id: "experience", key: "experience", label: "Experience" },
  { id: "projects", key: "projects", label: "Work" },
  { id: "skills", key: "skills", label: "Skills" },
  { id: "about", key: "about", label: "About" },
  { id: "contact", key: "connect", label: "Contact" },
] as const;

export const NAV_SECTIONS = ALL.filter((s) => portfolio.sections[s.key]);
