import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { listPosts } from "@/lib/queries";
import { makeSlug, slugify } from "@/lib/utils";
import { getRobloxGameInfo } from "@/lib/roblox";

const CreatePostSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(2000),
  script: z.string().max(200_000).optional(),
  categorySlug: z.string().min(1),
  robloxGameId: z.string().optional(),
  tags: z.array(z.string()).max(10).default([]),
  screenshots: z.array(z.string().url()).max(8).default([]),
  links: z
    .array(z.object({ label: z.string(), url: z.string().url() }))
    .max(6)
    .default([]),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const sortParam = url.searchParams.get("sort");
  const sort = (
    sortParam === "trending" || sortParam === "top" || sortParam === "recent"
      ? sortParam
      : "recent"
  ) as "trending" | "top" | "recent";

  const posts = await listPosts({
    sort,
    take: Math.min(parseInt(url.searchParams.get("take") ?? "12", 10), 50),
    skip: Math.max(parseInt(url.searchParams.get("skip") ?? "0", 10), 0),
    search: url.searchParams.get("q") ?? undefined,
    categorySlug: url.searchParams.get("category") ?? undefined,
    tag: url.searchParams.get("tag") ?? undefined,
  });
  return NextResponse.json({ posts });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = CreatePostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 },
    );
  }
  const data = parsed.data;

  const category = await db.category.findUnique({
    where: { slug: data.categorySlug },
  });
  if (!category) {
    return NextResponse.json(
      { error: "Unknown category" },
      { status: 422 },
    );
  }

  // Roblox info enrichment
  let robloxData: {
    name?: string;
    iconUrl?: string | null;
    thumbnailUrl?: string | null;
    creator?: string;
    playing?: number;
  } = {};
  if (data.robloxGameId) {
    const info = await getRobloxGameInfo(data.robloxGameId);
    if (info) {
      robloxData = {
        name: info.name,
        iconUrl: info.iconUrl,
        thumbnailUrl: info.thumbnailUrl,
        creator: info.creatorName,
        playing: info.playing,
      };
    }
  }

  const slug = makeSlug(data.title);

  const post = await db.post.create({
    data: {
      slug,
      title: data.title,
      description: data.description,
      script: data.script ?? null,
      categoryId: category.id,
      authorId: session.user.id,
      robloxGameId: data.robloxGameId ?? null,
      robloxGameName: robloxData.name ?? null,
      robloxIconUrl: robloxData.iconUrl ?? null,
      robloxThumbnailUrl: robloxData.thumbnailUrl ?? null,
      robloxCreator: robloxData.creator ?? null,
      robloxPlayers: robloxData.playing ?? null,
      screenshots:
        data.screenshots.length > 0 ? JSON.stringify(data.screenshots) : null,
      links: data.links.length > 0 ? JSON.stringify(data.links) : null,
      tags: {
        create: await Promise.all(
          data.tags.slice(0, 10).map(async (raw) => {
            const name = raw.trim().slice(0, 32);
            const tagSlug = slugify(name) || "tag";
            const tag = await db.tag.upsert({
              where: { slug: tagSlug },
              update: {},
              create: { slug: tagSlug, name },
            });
            return { tagId: tag.id };
          }),
        ),
      },
    },
  });

  return NextResponse.json({ id: post.id, slug: post.slug });
}
