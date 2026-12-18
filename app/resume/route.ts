import { redirect } from "next/navigation";
import { portfolio } from "@/content/portfolio";

/** /resume → the resume PDF set in content/portfolio.ts */
export function GET() {
  redirect(portfolio.meta.resumeUrl);
}
