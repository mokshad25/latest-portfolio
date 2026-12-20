import { Geist, Geist_Mono, Syne } from "next/font/google";

/**
 * Faces for the landing hero (components/hero/RingHero.tsx), set as CSS variables on the hero section:
 * Syne 800 for the name, Geist Mono for the ASCII ring, labels and small print, Geist for the top row and buttons.
 */
export const ringName = Syne({ weight: "800", subsets: ["latin"], variable: "--font-ring-name", display: "swap" });

export const ringMono = Geist_Mono({ weight: "400", subsets: ["latin"], variable: "--font-ring-mono", display: "swap" });

export const ringBody = Geist({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-ring-body", display: "swap" });
