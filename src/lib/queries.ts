import { db } from "@/lib/db";
import type { PostCardData } from "@/components/post/post-card";

export interface ListOptions {
  take?: number;
  skip?: number;
  sort?: "trending" | "recent" | "top";
  categorySlug?: string;
  tag?: string;
  search?: string;
  authorUsername?: string;
}

export async function listPosts(opts: ListOptions = {}): Promise<PostCardData[]> {
  const {
    take = 12,
    skip = 0,
    sort = "recent",
    categorySlug,
    tag,
    search,
    authorUsername,
  } = opts;

  const where: Record<string, unknown> = { status: "published" };

  if (categorySlug) where.category = { slug: categorySlug };
  if (authorUsername) where.author = { username: authorUsername };
  if (tag) where.tags = { some: { tag: { slug: tag } } };
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
      { robloxGameName: { contains: search } },
      { tags: { some: { tag: { name: { contains: search } } } } },
    ];
  }

  const orderBy =
    sort === "recent"
      ? { createdAt: "desc" as const }
      : sort === "top"
        ? { views: "desc" as const }
        : // trending = weighted recent + views
          [{ views: "desc" as const }, { createdAt: "desc" as const }];

  const rows = await db.post.findMany({
    where,
    orderBy,
    take,
    skip,
    include: {
      author: true,
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    robloxIconUrl: p.robloxIconUrl,
    robloxThumbnailUrl: p.robloxThumbnailUrl,
    robloxGameName: p.robloxGameName,
    robloxPlayers: p.robloxPlayers,
    views: p.views,
    likesCount: p._count.likes,
    commentsCount: p._count.comments,
    tags: p.tags.map((t) => t.tag.name),
    category: p.category
      ? { slug: p.category.slug, name: p.category.name, color: p.category.color }
      : null,
    createdAt: p.createdAt,
    author: {
      username: p.author.username,
      displayName: p.author.displayName,
      avatarUrl: p.author.avatarUrl,
      verified: p.author.verified,
    },
  }));
}

export async function getPostBySlug(slug: string) {
  const post = await db.post.findUnique({
    where: { slug },
    include: {
      author: {
        include: {
          _count: { select: { posts: true, followers: true, following: true } },
        },
      },
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true, bookmarks: true } },
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: "desc" },
        include: {
          author: true,
          replies: { include: { author: true }, orderBy: { createdAt: "asc" } },
        },
        take: 50,
      },
    },
  });
  return post;
}

export async function getSiteStats() {
  const [posts, users, copiesAgg] = await Promise.all([
    db.post.count({ where: { status: "published" } }),
    db.user.count(),
    db.post.aggregate({ _sum: { copies: true, views: true } }),
  ]);
  return {
    posts,
    users,
    copies: copiesAgg._sum.copies ?? 0,
    views: copiesAgg._sum.views ?? 0,
  };
}
