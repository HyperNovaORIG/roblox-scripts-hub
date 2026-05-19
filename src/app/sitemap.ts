import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const posts = await db.post
    .findMany({
      where: { status: "published" },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 1000,
    })
    .catch(() => []);

  const users = await db.user
    .findMany({ select: { username: true, updatedAt: true }, take: 500 })
    .catch(() => []);

  return [
    { url: base, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/trending`, changeFrequency: "hourly", priority: 0.8 },
    { url: `${base}/search`, changeFrequency: "daily", priority: 0.6 },
    ...posts.map((p) => ({
      url: `${base}/post/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...users.map((u) => ({
      url: `${base}/u/${u.username}`,
      lastModified: u.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
