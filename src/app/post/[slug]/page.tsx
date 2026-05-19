import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Eye,
  ExternalLink,
  Users,
  Gamepad2,
  Code2,
  Tag as TagIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPostBySlug, listPosts } from "@/lib/queries";
import { highlightLua } from "@/lib/highlight";
import { CodeBlock } from "@/components/post/code-block";
import { Comments } from "@/components/post/comments";
import { PostActions } from "@/components/post/post-actions";
import { PostGrid } from "@/components/post/post-grid";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatNumber, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Not found" };
  return {
    title: post.title,
    description: post.description.slice(0, 160),
    openGraph: {
      title: post.title,
      description: post.description.slice(0, 160),
      images: post.robloxThumbnailUrl ? [post.robloxThumbnailUrl] : undefined,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  // bump view count (non-blocking)
  db.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } })
    .catch(() => {});

  const session = await auth();
  const userId = session?.user?.id;

  const [liked, bookmarked] = userId
    ? await Promise.all([
        db.like.findUnique({
          where: { postId_userId: { postId: post.id, userId } },
        }),
        db.bookmark.findUnique({
          where: { postId_userId: { postId: post.id, userId } },
        }),
      ])
    : [null, null];

  const html = post.script ? await highlightLua(post.script) : "";

  const [relatedByAuthor, relatedByCategory] = await Promise.all([
    listPosts({ authorUsername: post.author.username, take: 3 }).then((r) =>
      r.filter((p) => p.id !== post.id).slice(0, 3),
    ),
    post.category
      ? listPosts({ categorySlug: post.category.slug, take: 6 }).then((r) =>
          r.filter((p) => p.id !== post.id).slice(0, 3),
        )
      : Promise.resolve([]),
  ]);

  const screenshots: string[] = post.screenshots
    ? JSON.parse(post.screenshots)
    : [];
  const links: { label: string; url: string }[] = post.links
    ? JSON.parse(post.links)
    : [];
  const tags = post.tags.map((t) => t.tag);

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <div className="relative rounded-3xl overflow-hidden glass-strong border border-[rgb(var(--border))] mb-6">
        <div className="relative aspect-[21/9] sm:aspect-[21/8] bg-gradient-to-br from-violet-900/40 via-fuchsia-900/30 to-cyan-900/30">
          {post.robloxThumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.robloxThumbnailUrl}
              alt={post.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--background))] via-[rgb(var(--background))]/40 to-transparent" />
          <div className="relative h-full flex flex-col justify-end p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {post.category && (
                <Badge>{post.category.name}</Badge>
              )}
              {post.robloxGameName && (
                <Badge variant="accent">
                  <Gamepad2 className="w-3 h-3 mr-1" />
                  {post.robloxGameName}
                </Badge>
              )}
              {tags.slice(0, 5).map((t) => (
                <Badge key={t.id} variant="muted">
                  <TagIcon className="w-3 h-3" />
                  {t.name}
                </Badge>
              ))}
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight max-w-3xl drop-shadow-md">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[rgb(var(--muted-foreground))]">
              <Link
                href={`/u/${post.author.username}`}
                className="flex items-center gap-2 hover:text-violet-300"
              >
                <Avatar
                  src={post.author.avatarUrl}
                  fallback={post.author.username}
                  size={28}
                />
                <span className="font-medium text-[rgb(var(--foreground))]">
                  {post.author.displayName ?? post.author.username}
                </span>
                {post.author.verified && (
                  <span className="text-cyan-400" title="Verified">✓</span>
                )}
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {timeAgo(post.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                {formatNumber(post.views)} views
              </span>
              {post.robloxPlayers != null && post.robloxPlayers > 0 && (
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <Users className="w-4 h-4" />
                  {formatNumber(post.robloxPlayers)} playing
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <PostActions
        postId={post.id}
        initialLikes={post._count.likes}
        initialLiked={!!liked}
        initialBookmarked={!!bookmarked}
      />

      <div className="grid lg:grid-cols-[1fr_300px] gap-8 mt-6">
        <div className="min-w-0 space-y-8">
          <section className="glass rounded-2xl p-6 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
            {post.description}
          </section>

          {post.script && (
            <section>
              <div className="flex items-center gap-2 mb-3 text-lg font-semibold">
                <Code2 className="w-5 h-5 text-violet-400" />
                Script
              </div>
              <CodeBlock postId={post.id} code={post.script} html={html} />
              <div className="mt-2 text-xs text-[rgb(var(--muted-foreground))] flex items-center gap-3">
                <span>{formatNumber(post.copies)} copies</span>
                <span>·</span>
                <span>Auto-highlighted as Lua</span>
              </div>
            </section>
          )}

          {screenshots.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Screenshots</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {screenshots.map((s, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={s}
                    alt=""
                    className="rounded-xl aspect-video object-cover w-full border border-[rgb(var(--border))]"
                  />
                ))}
              </div>
            </section>
          )}

          {links.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-3">Useful links</h2>
              <div className="space-y-2">
                {links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between glass rounded-xl px-4 py-3 hover:border-violet-500/40 transition-colors group"
                  >
                    <div className="min-w-0">
                      <div className="font-medium">{l.label}</div>
                      <div className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                        {l.url}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[rgb(var(--muted-foreground))] group-hover:text-violet-300" />
                  </a>
                ))}
              </div>
            </section>
          )}

          <Comments
            postId={post.id}
            initial={post.comments.map((c) => ({
              id: c.id,
              body: c.body,
              createdAt: c.createdAt,
              author: {
                username: c.author.username,
                displayName: c.author.displayName,
                avatarUrl: c.author.avatarUrl,
              },
            }))}
          />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="glass rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))] mb-3">
              About the author
            </div>
            <Link
              href={`/u/${post.author.username}`}
              className="flex items-center gap-3"
            >
              <Avatar
                src={post.author.avatarUrl}
                fallback={post.author.username}
                size={48}
              />
              <div className="min-w-0">
                <div className="font-semibold truncate">
                  {post.author.displayName ?? post.author.username}
                </div>
                <div className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                  @{post.author.username}
                </div>
              </div>
            </Link>
            {post.author.bio && (
              <p className="text-sm text-[rgb(var(--muted-foreground))] mt-3 line-clamp-3">
                {post.author.bio}
              </p>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[rgb(var(--muted))]/40 py-2">
                <div className="font-bold">{post.author._count.posts}</div>
                <div className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
                  Posts
                </div>
              </div>
              <div className="rounded-lg bg-[rgb(var(--muted))]/40 py-2">
                <div className="font-bold">{post.author._count.followers}</div>
                <div className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
                  Followers
                </div>
              </div>
              <div className="rounded-lg bg-[rgb(var(--muted))]/40 py-2">
                <div className="font-bold">{post.author.reputation}</div>
                <div className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
                  Rep
                </div>
              </div>
            </div>
          </div>

          {post.robloxGameId && (
            <div className="glass rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))] mb-3">
                Roblox game
              </div>
              <div className="flex items-center gap-3">
                {post.robloxIconUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.robloxIconUrl}
                    alt={post.robloxGameName ?? ""}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    {post.robloxGameName}
                  </div>
                  <div className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                    by {post.robloxCreator}
                  </div>
                </div>
              </div>
              <a
                href={`https://www.roblox.com/games/${post.robloxGameId}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
              >
                <ExternalLink className="w-3 h-3" />
                View on Roblox
              </a>
            </div>
          )}

          {relatedByAuthor.length > 0 && (
            <div className="glass rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))] mb-3">
                More from this author
              </div>
              <div className="space-y-3">
                {relatedByAuthor.map((r) => (
                  <Link
                    key={r.id}
                    href={`/post/${r.slug}`}
                    className="block hover:opacity-80 transition"
                  >
                    <div className="text-sm font-medium line-clamp-1">
                      {r.title}
                    </div>
                    <div className="text-[11px] text-[rgb(var(--muted-foreground))]">
                      {formatNumber(r.views)} views · {timeAgo(r.createdAt)}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {relatedByCategory.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">Related posts</h2>
          <PostGrid posts={relatedByCategory} />
        </section>
      )}
    </article>
  );
}
