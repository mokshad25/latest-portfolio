import { Hanken_Grotesk, Martian_Mono, Redaction } from "next/font/google";
import localFont from "next/font/local";

/**
 * The whole type system. Everything reads these four variables; nothing loads its own font.
 * Display: Redaction 400. Headings and project names only, never small text.
 * Pixel:   Redaction's bitmap cuts, for one expressive word per section. 35 and 20 are the steps a name
 *          passes through when it sharpens on hover (see .pixel in globals.css).
 * Body:    Hanken Grotesk (variable). Reading text, links, buttons, labels.
 * Mono:    Martian Mono (variable). Numbers, short labels and ASCII art, never sentences.
 * Licences: all SIL OFL 1.1 (app/_fonts/OFL-Redaction.txt for the files kept here).
 */
export const display = Redaction({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap", adjustFontFallback: false, fallback: ["Georgia", "serif"] });

export const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mono", display: "swap" });

const pixel = localFont({ src: "./_fonts/redaction-50.woff2", variable: "--font-pixel", display: "swap", preload: false });
const pixel35 = localFont({ src: "./_fonts/redaction-35.woff2", variable: "--font-pixel-35", display: "swap", preload: false });
const pixel20 = localFont({ src: "./_fonts/redaction-20.woff2", variable: "--font-pixel-20", display: "swap", preload: false });

export const fontVariables = [display, body, mono, pixel, pixel35, pixel20].map((f) => f.variable).join(" ");
