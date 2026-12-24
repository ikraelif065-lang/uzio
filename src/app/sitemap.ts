import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { experts } from "@/lib/data/experts";
import { services } from "@/lib/data/services";
import { listVerifiedDbExperts } from "@/lib/experts.server";
import { listDbServices } from "@/lib/services.server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  let dbExpertSlugs: string[] = [];
  let dbServiceSlugs: string[] = [];
  try {
    dbExpertSlugs = (await listVerifiedDbExperts()).map((expert) => expert.slug);
    dbServiceSlugs = (await listDbServices()).map((service) => service.slug);
  } catch {
    dbExpertSlugs = [];
    dbServiceSlugs = [];
  }

  const staticRoutes: {
    path: string;
    priority: number;
    changeFrequency: "daily" | "weekly" | "monthly";
  }[] = [
    { path: "", priority: 1, changeFrequency: "daily" },
    { path: "/uzmanlar", priority: 0.9, changeFrequency: "daily" },
    { path: "/kategoriler", priority: 0.8, changeFrequency: "weekly" },
    { path: "/uzman-ol", priority: 0.7, changeFrequency: "monthly" },
    { path: "/giris", priority: 0.3, changeFrequency: "monthly" },
    { path: "/kayit", priority: 0.3, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...[...experts.map((expert) => expert.slug), ...dbExpertSlugs].map((slug) => ({
      url: `${SITE_URL}/uzman/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...[...services.map((service) => service.slug), ...dbServiceSlugs].map((slug) => ({
      url: `${SITE_URL}/hizmet/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
