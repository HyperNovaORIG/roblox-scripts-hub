"use client";

import { PostCard, PostCardSkeleton, type PostCardData } from "./post-card";

export function PostGrid({
  posts,
  emptyLabel = "Nothing here yet.",
}: {
  posts: PostCardData[];
  emptyLabel?: string;
}) {
  if (posts.length === 0) {
    return (
      <div className="glass rounded-2xl py-16 text-center text-[rgb(var(--muted-foreground))]">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {posts.map((p, i) => (
        <PostCard key={p.id} post={p} index={i} />
      ))}
    </div>
  );
}

export function PostGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <PostCardSkeleton key={i} />
      ))}
    </div>
  );
}
