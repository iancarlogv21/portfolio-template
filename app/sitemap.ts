// app/sitemap.ts
// Tells search engines which pages to index (served at /sitemap.xml).
// The section pages give Google real pages it can list under the site (sitelinks).
import type { MetadataRoute } from "next";
import { site } from "@/data/site";

const SECTIONS = ["projects", "certifications", "stack", "experience", "recommendations", "blog"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...SECTIONS.map((s) => ({
      url: `${site.url}/${s}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
