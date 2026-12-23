import { IBM_Plex_Mono, Instrument_Sans } from "next/font/google";

/** Glyph face for the ASCII swarm (drawn on canvas only). */
export const asciiMono = IBM_Plex_Mono({ weight: ["600"], subsets: ["latin"], display: "swap", preload: false });

/** Face the word shapes are drawn in before sampling (matches the prototype). */
export const asciiSans = Instrument_Sans({ weight: ["700"], subsets: ["latin"], display: "swap", preload: false });
