import { Flame } from "lucide-react";
import { listPosts } from "@/lib/queries";
import { PostGrid } from "@/components/post/post-grid";

export const dynamic = "force-dynamic";

export default async function TrendingPage() {
  const posts = await listPosts({ sort: "trending", take: 24 });
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="flex items-center gap-2 mb-2">
        <Flame className="w-6 h-6 text-rose-400" />
        <h1 className="text-3xl font-bold">Trending</h1>
      </div>
      <p className="text-[rgb(var(--muted-foreground))] mb-8">
        Hottest scripts climbing the leaderboard right now.
      </p>
      <PostGrid posts={posts} />
    </div>
  );
}
