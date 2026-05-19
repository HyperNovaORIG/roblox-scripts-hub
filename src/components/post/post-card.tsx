"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Heart, MessageSquare, Tag as TagIcon, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatNumber, timeAgo } from "@/lib/utils";

export interface PostCardData {
  id: string;
  slug: string;
  title: string;
  description: string;
  robloxIconUrl?: string | null;
  robloxThumbnailUrl?: string | null;
  robloxGameName?: string | null;
  robloxPlayers?: number | null;
  views: number;
  likesCount: number;
  commentsCount: number;
  tags: string[];
  category?: { slug: string; name: string; color?: string | null } | null;
  createdAt: string | Date;
  author: {
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    verified?: boolean;
  };
}

export function PostCard({
  post,
  index = 0,
}: {
  post: PostCardData;
  index?: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.04 }}
      className="group relative rounded-2xl overflow-hidden glass border border-[rgb(var(--border))]/60 hover:border-violet-500/40 glow-hover"
    >
      <Link href={`/post/${post.slug}`} className="block">
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-violet-900/40 via-fuchsia-900/30 to-cyan-900/30">
          {post.robloxThumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.robloxThumbnailUrl}
              alt={post.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-white/40 text-xs">
              No preview
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          {post.category && (
            <Badge
              variant="default"
              className="absolute top-3 left-3 backdrop-blur-md"
            >
              {post.category.name}
            </Badge>
          )}

          {post.robloxPlayers != null && post.robloxPlayers > 0 && (
            <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-strong text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <Users className="w-3 h-3" />
              {formatNumber(post.robloxPlayers)}
            </div>
          )}

          {post.robloxIconUrl && (
            <div className="absolute -bottom-5 left-4 w-14 h-14 rounded-xl overflow-hidden ring-2 ring-[rgb(var(--background))] shadow-xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.robloxIconUrl}
                alt={post.robloxGameName ?? "Game icon"}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        <div className={"px-5 pt-7 pb-4" + (post.robloxIconUrl ? " pl-20" : "")}>
          {post.robloxGameName && (
            <div className="text-[11px] uppercase tracking-wider text-violet-400 font-semibold mb-1 truncate">
              {post.robloxGameName}
            </div>
          )}
          <h3 className="font-semibold text-base leading-snug line-clamp-2 group-hover:text-gradient transition-colors">
            {post.title}
          </h3>
          <p className="mt-1.5 text-sm text-[rgb(var(--muted-foreground))] line-clamp-2">
            {post.description}
          </p>

          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[rgb(var(--muted))]/40 text-[10px] text-[rgb(var(--muted-foreground))]"
                >
                  <TagIcon className="w-2.5 h-2.5" />
                  {t}
                </span>
              ))}
              {post.tags.length > 4 && (
                <span className="text-[10px] text-[rgb(var(--muted-foreground))] px-1">
                  +{post.tags.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>

      <div className="px-5 pb-4 flex items-center justify-between gap-3">
        <Link
          href={`/u/${post.author.username}`}
          className="flex items-center gap-2 min-w-0 group/author"
        >
          <Avatar
            src={post.author.avatarUrl}
            fallback={post.author.username}
            size={26}
          />
          <div className="min-w-0">
            <div className="text-xs font-medium truncate group-hover/author:text-violet-300 transition-colors">
              {post.author.displayName ?? post.author.username}
              {post.author.verified && (
                <span className="ml-1 text-cyan-400" title="Verified">
                  ✓
                </span>
              )}
            </div>
            <div className="text-[10px] text-[rgb(var(--muted-foreground))]">
              {timeAgo(post.createdAt)}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3 text-[rgb(var(--muted-foreground))] text-[11px] font-medium shrink-0">
          <span className="inline-flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {formatNumber(post.views)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" />
            {formatNumber(post.likesCount)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {formatNumber(post.commentsCount)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden glass border border-[rgb(var(--border))]/60">
      <div className="aspect-[16/9] skeleton" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-2/3 skeleton" />
        <div className="h-3 w-full skeleton" />
        <div className="h-3 w-5/6 skeleton" />
        <div className="h-4 w-1/3 skeleton mt-3" />
      </div>
    </div>
  );
}
