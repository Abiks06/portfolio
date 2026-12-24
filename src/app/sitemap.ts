import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/github";
import { TRACKS } from "@/lib/resume";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...projects.map((p) => ({ url: `${SITE_URL}/work/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${SITE_URL}/cv`, changeFrequency: "monthly", priority: 0.6 },
    ...TRACKS.map((t) => ({ url: `${SITE_URL}/cv/${t.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
