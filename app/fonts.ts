import { Instrument_Serif, Big_Shoulders, Hanken_Grotesk } from "next/font/google";
import localFont from "next/font/local";

/**
 * Type system (see Master prompt → Typography).
 * Display: Instrument Serif (free fallback for PP Editorial New)
 * Body:    Hanken Grotesk — temporary stand-in for General Sans (Fontshare, not on npm).
 *          To switch: drop GeneralSans-Variable.woff2 in app/fonts/ and swap this for localFont.
 * Mono:    Departure Mono (free fallback for PP Fraktion Mono)
 * Loader:  Big Shoulders Display, opsz 72 / weight 900 (fallback for PP Formula Condensed)
 */
export const display = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const body = Hanken_Grotesk({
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
