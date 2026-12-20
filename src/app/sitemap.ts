import type { MetadataRoute } from "next";
import { seoConfig } from "@/lib/seo";
import coursesData from "@/data/courses.json";

const staticRoutes = ["", "/kursus", "/dashboard", "/sertifikat/KMJ-DEMO-2026"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const baseEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${seoConfig.siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/kursus" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/kursus" ? 0.9 : 0.7,
  }));

  const courseEntries: MetadataRoute.Sitemap = coursesData.map((course) => ({
    url: `${seoConfig.siteUrl}/kursus/${course.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...baseEntries, ...courseEntries];
}
