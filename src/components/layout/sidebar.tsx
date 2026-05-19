"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Flame,
  Sparkles,
  Bookmark,
  Compass,
  Hash,
  Trophy,
  Gamepad2,
  Library,
} from "lucide-react";
import { CATEGORIES, GENRES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const MAIN_NAV = [
  { label: "Home", href: "/", icon: Home },
  { label: "Trending", href: "/trending", icon: Flame },
  { label: "Discover", href: "/search", icon: Compass },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "Leaderboard", href: "/?leaderboard=1", icon: Trophy },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:block w-64 shrink-0 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto pr-2">
      <div className="space-y-1">
        {MAIN_NAV.map(({ label, href, icon: Icon }) => {
          const active =
            href === "/" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-violet-500/15 text-violet-200 ring-1 ring-violet-500/30"
                  : "text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]/40 hover:text-[rgb(var(--foreground))]",
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="flex items-center gap-2 px-3 py-2 text-[11px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
          <Library className="w-3 h-3" /> Categories
        </div>
        <div className="space-y-0.5">
          {CATEGORIES.map((c) => {
            const active = pathname === `/category/${c.slug}`;
            return (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                  active
                    ? "bg-[rgb(var(--muted))]/60 text-[rgb(var(--foreground))]"
                    : "text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]/40 hover:text-[rgb(var(--foreground))]",
                )}
              >
                <span
                  className={cn(
                    "w-2 h-2 rounded-full bg-gradient-to-br",
                    c.color,
                  )}
                />
                {c.name}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-6 mb-8">
        <div className="flex items-center gap-2 px-3 py-2 text-[11px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
          <Gamepad2 className="w-3 h-3" /> Genres
        </div>
        <div className="flex flex-wrap gap-1.5 px-2">
          {GENRES.map((g) => (
            <Link
              key={g}
              href={`/search?genre=${encodeURIComponent(g)}`}
              className="text-[11px] px-2.5 py-1 rounded-full border border-[rgb(var(--border))] text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:border-violet-500/50 hover:bg-violet-500/10 transition"
            >
              <Hash className="w-2.5 h-2.5 inline mr-1 -mt-px" />
              {g}
            </Link>
          ))}
        </div>
      </div>

      <div className="glass rounded-2xl p-4 text-xs text-[rgb(var(--muted-foreground))] space-y-2">
        <div className="flex items-center gap-2 font-semibold text-[rgb(var(--foreground))]">
          <Sparkles className="w-4 h-4 text-violet-400" />
          Pro tip
        </div>
        <p>
          Use the search bar (<kbd className="px-1 rounded bg-[rgb(var(--muted))]/60">⌘K</kbd>) or filters to dial in by category, tag and Roblox game.
        </p>
      </div>
    </aside>
  );
}
