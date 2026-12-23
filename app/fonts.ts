import { Archivo, Sometype_Mono } from "next/font/google";

/**
 * Two families. Archivo does all the talking: its width axis gives the wide headlines and the normal text.
 * Sometype Mono is for readings only: figures, axis labels, times.
 */
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
export const sometype = Sometype_Mono({ subsets: ["latin"], variable: "--font-sometype", display: "swap" });
