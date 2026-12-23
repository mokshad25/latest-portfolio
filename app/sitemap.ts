import type { MetadataRoute } from "next";
import { portfolio } from "@/content/portfolio";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = portfolio.meta.lastUpdated;
  return [{ url: SITE_URL, lastModified }, ...portfolio.projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, lastModified }))];
}
