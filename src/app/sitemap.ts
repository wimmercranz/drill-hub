import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/email";

// Built on request (the database isn't available while the site is being built).
export const dynamic = "force-dynamic";

/** Every public page Google should know about: the library, each public drill and each skill category. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const [drills, categories] = await Promise.all([
    db.drill.findMany({ where: { visibility: "PUBLIC" }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ where: { sport: { active: true } }, select: { slug: true } }),
  ]);
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/drills`, changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: `${base}/drills?cat=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...drills.map((d) => ({ url: `${base}/drills/${d.slug}`, lastModified: d.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/terms`, priority: 0.1 },
    { url: `${base}/privacy`, priority: 0.1 },
  ];
}
