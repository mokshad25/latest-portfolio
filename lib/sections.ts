import { portfolio } from "@/content/portfolio";
import { ROMAN } from "./text";

/** Numbered sections shown in the nav and progress rail, in page order. */
const ALL = [
  { id: "experience", key: "experience", label: "Experience" },
  { id: "projects", key: "projects", label: "Work" },
  { id: "skills", key: "skills", label: "Skills" },
  { id: "about", key: "about", label: "About" },
  { id: "contact", key: "connect", label: "Contact" },
] as const;

export const NAV_SECTIONS = ALL.filter((s) => portfolio.sections[s.key]).map((s, i) => ({ ...s, numeral: ROMAN[i] }));

export const numeralFor = (id: string) => NAV_SECTIONS.find((s) => s.id === id)?.numeral;
