import { Suspense } from "react";
import { Flame, Clock, Sparkles, Layout } from "lucide-react";
import { Hero } from "@/components/post/hero";
import { CategoryGrid } from "@/components/post/category-grid";
import { SectionHeader } from "@/components/post/section-header";
import { PostGrid, PostGridSkeleton } from "@/components/post/post-grid";
import { Sidebar } from "@/components/layout/sidebar";
import { listPosts, getSiteStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function TrendingSection() {
  const posts = await listPosts({ sort: "trending", take: 6 });
  return (
    <PostGrid
      posts={posts}
      emptyLabel="No trending posts yet. Be the first to upload!"
    />
  );
}

async function RecentSection() {
  const posts = await listPosts({ sort: "recent", take: 6, skip: 0 });
  return <PostGrid posts={posts} emptyLabel="No recent uploads." />;
}

async function PopularSection() {
  const posts = await listPosts({ sort: "top", take: 3 });
  return <PostGrid posts={posts} emptyLabel="No popular scripts yet." />;
}

export default async function Home() {
  const stats = await getSiteStats();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="flex gap-8">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Hero stats={stats} />

          <SectionHeader
            title="Trending now"
            subtitle="Scripts blowing up across the community."
            icon={<Flame className="w-5 h-5 text-rose-400" />}
            href="/trending"
          />
          <Suspense fallback={<PostGridSkeleton count={6} />}>
            <TrendingSection />
          </Suspense>

          <SectionHeader
            title="Recently uploaded"
            subtitle="Fresh drops from the hub."
            icon={<Clock className="w-5 h-5 text-cyan-400" />}
            href="/search?sort=recent"
          />
          <Suspense fallback={<PostGridSkeleton count={6} />}>
            <RecentSection />
          </Suspense>

          <SectionHeader
            title="Popular scripts"
            subtitle="Most copied, most loved."
            icon={<Sparkles className="w-5 h-5 text-violet-400" />}
            href="/search?sort=top"
          />
          <Suspense fallback={<PostGridSkeleton count={3} />}>
            <PopularSection />
          </Suspense>

          <SectionHeader
            title="Browse categories"
            subtitle="Pick your flavor of chaos."
            icon={<Layout className="w-5 h-5 text-fuchsia-400" />}
          />
          <CategoryGrid />
        </div>
      </div>
    </div>
  );
}
