import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { listPosts } from "@/lib/queries";
import { PostGrid } from "@/components/post/post-grid";
import { CATEGORIES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  const meta = CATEGORIES.find((c) => c.slug === slug);
  if (!category && !meta) notFound();

  const posts = await listPosts({ categorySlug: slug, take: 30 });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div
        className={`relative overflow-hidden rounded-3xl p-8 sm:p-12 mb-8 glass-strong border border-[rgb(var(--border))]`}
      >
        <div
          className={`absolute -top-10 -right-10 w-72 h-72 rounded-full bg-gradient-to-br ${meta?.color ?? "from-violet-500 to-cyan-500"} opacity-30 blur-3xl`}
        />
        <div className="relative">
          <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
            Category
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mt-1">
            {meta?.name ?? category?.name}
          </h1>
          <p className="text-[rgb(var(--muted-foreground))] mt-2 max-w-2xl">
            {meta?.description ??
              category?.description ??
              "Browse scripts in this category."}
          </p>
        </div>
      </div>
      <PostGrid posts={posts} emptyLabel="No scripts in this category yet." />
    </div>
  );
}
