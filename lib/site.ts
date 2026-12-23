import { existsSync } from "node:fs";
import { join } from "node:path";

/** The public address: set NEXT_PUBLIC_SITE_URL for a custom domain; Vercel supplies its own otherwise. */
const host = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = host ? (host.startsWith("http") ? host : `https://${host}`).replace(/\/$/, "") : "http://localhost:3000";

/** Résumé links appear only once public/resume.pdf exists (checked at build time). */
export const RESUME_URL = existsSync(join(process.cwd(), "public", "resume.pdf")) ? "/resume.pdf" : undefined;
