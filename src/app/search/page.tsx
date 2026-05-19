import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";
import { listPosts } from "@/lib/queries";
import { PostGrid } from "@/components/post/post-grid";
import { CATEGORIES, GENRES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    category?: string;
    genre?: string;
    author?: string;
    tag?: string;
  }>;
}) {
  const sp = await searchParams;
  const sort: "trending" | "recent" | "top" =
    sp.sort === "trending" || sp.sort === "top" ? sp.sort : "recent";

  const posts = await listPosts({
    sort,
    search: sp.q,
    categorySlug: sp.category,
    authorUsername: sp.author,
    tag: sp.tag,
    take: 30,
  });

  const filterChips: { label: string; key: string; value: string }[] = [];
  if (sp.q) filterChips.push({ label: `“${sp.q}”`, key: "q", value: sp.q });
  if (sp.category)
    filterChips.push({
      label: CATEGORIES.find((c) => c.slug === sp.category)?.name ?? sp.category,
      key: "category",
      value: sp.category,
    });
  if (sp.genre)
    filterChips.push({ label: sp.genre, key: "genre", value: sp.genre });
  if (sp.author) filterChips.push({ label: `@${sp.author}`, key: "author", value: sp.author });

  const buildHref = (overrides: Record<string, string | undefined>) => {
    const next = { ...sp, ...overrides };
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v) usp.set(k, v);
    }
    const str = usp.toString();
    return str ? `/search?${str}` : "/search";
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <div className="flex items-center gap-2 text-[rgb(var(--muted-foreground))]">
        <SearchIcon className="w-4 h-4" />
        <h1 className="text-2xl font-bold text-[rgb(var(--foreground))]">
          {sp.q ? `Results for "${sp.q}"` : "Discover scripts"}
        </h1>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(["recent", "trending", "top"] as const).map((s) => (
          <Link
            key={s}
            href={buildHref({ sort: s })}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              sort === s
                ? "bg-violet-500/20 text-violet-200 border-violet-500/40"
                : "border-[rgb(var(--border))] text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]"
            }`}
          >
            {s === "recent" ? "Recent" : s === "trending" ? "Trending" : "Top"}
          </Link>
        ))}

        <div className="w-px h-5 bg-[rgb(var(--border))] mx-1" />

        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={buildHref({
              category: sp.category === c.slug ? undefined : c.slug,
            })}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              sp.category === c.slug
                ? "bg-cyan-500/20 text-cyan-200 border-cyan-500/40"
                : "border-[rgb(var(--border))] text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))] pt-1.5 pr-1">
          Genres
        </span>
        {GENRES.map((g) => (
          <Link
            key={g}
            href={buildHref({ genre: sp.genre === g ? undefined : g })}
            className={`px-2.5 py-1 rounded-full text-[11px] border ${
              sp.genre === g
                ? "bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-500/40"
                : "border-[rgb(var(--border))] text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]"
            }`}
          >
            #{g}
          </Link>
        ))}
      </div>

      {filterChips.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {filterChips.map((c) => (
            <Link
              key={c.key}
              href={buildHref({ [c.key]: undefined })}
              className="px-2.5 py-1 rounded-full text-[11px] border border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
            >
              {c.label} ✕
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        <PostGrid posts={posts} emptyLabel="No results. Try different filters." />
      </div>
    </div>
  );
}
