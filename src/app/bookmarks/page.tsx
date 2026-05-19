import { redirect } from "next/navigation";
import { Bookmark } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PostGrid } from "@/components/post/post-grid";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/bookmarks");
  }

  const bookmarks = await db.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      post: {
        include: {
          author: true,
          category: true,
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
        },
      },
    },
  });

  const posts = bookmarks
    .filter((b) => b.post && b.post.status === "published")
    .map((b) => ({
      id: b.post.id,
      slug: b.post.slug,
      title: b.post.title,
      description: b.post.description,
      robloxIconUrl: b.post.robloxIconUrl,
      robloxThumbnailUrl: b.post.robloxThumbnailUrl,
      robloxGameName: b.post.robloxGameName,
      robloxPlayers: b.post.robloxPlayers,
      views: b.post.views,
      likesCount: b.post._count.likes,
      commentsCount: b.post._count.comments,
      tags: b.post.tags.map((t) => t.tag.name),
      category: b.post.category
        ? {
            slug: b.post.category.slug,
            name: b.post.category.name,
            color: b.post.category.color,
          }
        : null,
      createdAt: b.post.createdAt,
      author: {
        username: b.post.author.username,
        displayName: b.post.author.displayName,
        avatarUrl: b.post.author.avatarUrl,
        verified: b.post.author.verified,
      },
    }));

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="flex items-center gap-2 mb-2">
        <Bookmark className="w-6 h-6 text-cyan-400" />
        <h1 className="text-3xl font-bold">Saved scripts</h1>
      </div>
      <p className="text-[rgb(var(--muted-foreground))] mb-8">
        Your private bookmark collection.
      </p>
      <PostGrid
        posts={posts}
        emptyLabel="You haven't bookmarked anything yet. Hit the save button on any post."
      />
    </div>
  );
}
