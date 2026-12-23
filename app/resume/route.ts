import { redirect } from "next/navigation";
import { RESUME_URL } from "@/lib/site";

/** /resume opens the PDF, or the contact section until there is one. */
export function GET() {
  redirect(RESUME_URL ?? "/#contact");
}
