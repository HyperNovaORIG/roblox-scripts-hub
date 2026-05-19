import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Trophy, Users, Sparkles, MessageSquare } from "lucide-react";
import { db } from "@/lib/db";
import { listPosts } from "@/lib/queries";
import { PostGrid } from "@/components/post/post-grid";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatNumber, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username },
    include: {
      _count: {
        select: { posts: true, followers: true, following: true, comments: true },
      },
      badges: { include: { badge: true } },
    },
  });
  if (!user) notFound();

  const posts = await listPosts({ authorUsername: username, take: 24 });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="relative rounded-3xl overflow-hidden glass-strong border border-[rgb(var(--border))]">
        <div
          className="h-40 sm:h-56 w-full bg-gradient-to-br from-violet-700/60 via-fuchsia-700/40 to-cyan-700/40"
          style={
            user.bannerUrl
              ? {
                  backgroundImage: `url(${user.bannerUrl})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        />
        <div className="px-6 sm:px-10 pb-6 -mt-12 sm:-mt-16 flex flex-col sm:flex-row sm:items-end gap-5">
          <div className="rounded-2xl ring-4 ring-[rgb(var(--background))] shadow-2xl w-fit">
            <Avatar
              src={user.avatarUrl}
              fallback={user.username}
              size={112}
              className="rounded-2xl"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold truncate">
                {user.displayName ?? user.username}
              </h1>
              {user.verified && (
                <Badge variant="accent">
                  <Sparkles className="w-3 h-3" />
                  Verified
                </Badge>
              )}
              {user.role !== "user" && (
                <Badge variant="default">{user.role}</Badge>
              )}
            </div>
            <div className="text-sm text-[rgb(var(--muted-foreground))] mt-0.5">
              @{user.username}
            </div>
            {user.bio && (
              <p className="text-sm mt-3 max-w-2xl text-[rgb(var(--foreground))]/90">
                {user.bio}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[rgb(var(--muted-foreground))]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {timeAgo(user.createdAt)}
              </span>
              {user.robloxUsername && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  Roblox: {user.robloxUsername}
                </span>
              )}
              {user.discord && (
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Discord: {user.discord}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 border-t border-[rgb(var(--border))]/60">
          {[
            { label: "Posts", value: user._count.posts, icon: Sparkles },
            { label: "Followers", value: user._count.followers, icon: Users },
            { label: "Following", value: user._count.following, icon: Users },
            { label: "Reputation", value: user.reputation, icon: Trophy },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="text-center py-4 border-r last:border-r-0 border-[rgb(var(--border))]/60"
            >
              <Icon className="w-4 h-4 mx-auto text-violet-400 mb-1" />
              <div className="text-xl font-bold tabular-nums">
                {formatNumber(value)}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {user.badges.length > 0 && (
        <div className="mt-6 glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))] mb-3">
            Badges
          </div>
          <div className="flex flex-wrap gap-2">
            {user.badges.map((b) => (
              <Badge key={b.badgeId} variant="default">
                <Trophy className="w-3 h-3" /> {b.badge.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Posts</h2>
          <Link
            href={`/search?author=${user.username}`}
            className="text-sm text-[rgb(var(--muted-foreground))] hover:text-violet-300"
          >
            View all
          </Link>
        </div>
        <PostGrid
          posts={posts}
          emptyLabel="No posts yet."
        />
      </div>
    </div>
  );
}
