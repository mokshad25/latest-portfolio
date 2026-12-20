import { Familjen_Grotesk, IBM_Plex_Sans, Big_Shoulders, Archivo_Black } from "next/font/google";
import localFont from "next/font/local";

/**
 * Type system (Hallmark · Cobalt, monochrome):
 * Display: Familjen Grotesk 600 — heads, figures, labels (never mono for labels)
 * Body:    IBM Plex Sans 400/500
 * Outlier: Departure Mono — only where mono is the material: terminal, graph labels
 * Loader:  Big Shoulders (opsz 72 / 900) — used only to draw the glyph-art name on canvas
 */
export const display = Familjen_Grotesk({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const body = IBM_Plex_Sans({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const mono = localFont({
  src: "../node_modules/@fontsource/departure-mono/files/departure-mono-latin-400-normal.woff2",
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["ui-monospace", "Menlo", "monospace"],
});

export const loader = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-loader",
  axes: ["opsz"],
  adjustFontFallback: false,
  display: "swap",
});

/** Footer: the chalk name (drawn to canvas) and the serif tagline */
export const chalk = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-chalk",
  display: "swap",
  preload: false,
});

export const instrumentSerif = localFont({
  src: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  variable: "--font-serif",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});
