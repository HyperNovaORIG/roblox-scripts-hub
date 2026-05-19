"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Upload,
  Sun,
  Moon,
  Bell,
  LogOut,
  User as UserIcon,
  Bookmark,
  Sparkles,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const isDark = mounted && (resolvedTheme ?? theme) === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-[rgb(var(--border))]/60 glass-strong">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 grid place-items-center text-white shadow-[0_4px_20px_rgba(168,85,247,0.45)]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <div className="font-bold text-lg leading-none text-gradient">
              {SITE.name}
            </div>
            <div className="text-[10px] text-[rgb(var(--muted-foreground))] mt-0.5">
              Roblox Scripts Hub
            </div>
          </div>
        </Link>

        <form
          onSubmit={onSearch}
          className="hidden md:flex flex-1 max-w-xl mx-3 relative"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <Input
            placeholder="Search scripts, games, creators…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            className="pl-10 pr-16 h-11"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-[rgb(var(--border))] bg-[rgb(var(--muted))]/40 text-[10px] text-[rgb(var(--muted-foreground))]">
            ⌘K
          </kbd>
          <AnimatePresence>
            {open && query.length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute top-12 left-0 right-0 glass-strong rounded-xl p-2 shadow-2xl z-50"
              >
                <div className="text-[11px] uppercase tracking-wider text-[rgb(var(--muted-foreground))] px-2 py-1">
                  Press Enter to search
                </div>
                <div
                  className="px-3 py-2 rounded-lg hover:bg-[rgb(var(--muted))]/50 text-sm cursor-pointer flex items-center gap-2"
                  onMouseDown={() =>
                    router.push(`/search?q=${encodeURIComponent(query)}`)
                  }
                >
                  <Search className="w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                  Search “{query}”
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <nav className="ml-auto flex items-center gap-1.5">
          <Link
            href="/trending"
            className={cn(
              "hidden sm:inline-flex px-3 py-2 rounded-xl text-sm font-medium transition-colors",
              pathname === "/trending"
                ? "text-violet-300 bg-violet-500/10"
                : "text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]",
            )}
          >
            Trending
          </Link>
          <Link
            href="/bookmarks"
            className={cn(
              "hidden sm:inline-flex px-3 py-2 rounded-xl text-sm font-medium transition-colors",
              pathname === "/bookmarks"
                ? "text-violet-300 bg-violet-500/10"
                : "text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]",
            )}
          >
            Saved
          </Link>

          <Button
            asChild
            size="sm"
            className="hidden sm:inline-flex h-10 px-4"
          >
            <Link href="/upload">
              <Upload className="w-4 h-4" />
              <span>Upload</span>
            </Link>
          </Button>

          <button
            aria-label="Toggle theme"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="h-10 w-10 grid place-items-center rounded-xl hover:bg-[rgb(var(--muted))]/40 transition-colors"
          >
            {mounted &&
              (isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              ))}
          </button>

          <button
            aria-label="Notifications"
            className="hidden sm:grid h-10 w-10 place-items-center rounded-xl hover:bg-[rgb(var(--muted))]/40 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[rgb(var(--background))]" />
          </button>

          {session?.user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((m) => !m)}
                className="ml-1 rounded-full ring-2 ring-transparent hover:ring-violet-500/40 transition"
              >
                <Avatar
                  src={session.user.avatarUrl ?? null}
                  fallback={session.user.username || "U"}
                  size={36}
                />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 top-12 w-56 glass-strong rounded-2xl p-2 shadow-2xl z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-[rgb(var(--border))]/60">
                      <div className="font-semibold">
                        {session.user.name ?? session.user.username}
                      </div>
                      <div className="text-xs text-[rgb(var(--muted-foreground))]">
                        @{session.user.username}
                      </div>
                    </div>
                    <Link
                      href={`/u/${session.user.username}`}
                      className="flex items-center gap-2 px-3 py-2 mt-1 rounded-lg hover:bg-[rgb(var(--muted))]/50 text-sm"
                    >
                      <UserIcon className="w-4 h-4" /> Profile
                    </Link>
                    <Link
                      href="/bookmarks"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[rgb(var(--muted))]/50 text-sm"
                    >
                      <Bookmark className="w-4 h-4" /> Bookmarks
                    </Link>
                    <Link
                      href="/upload"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[rgb(var(--muted))]/50 text-sm sm:hidden"
                    >
                      <Upload className="w-4 h-4" /> Upload
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-300 text-sm"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Sign up</Link>
              </Button>
            </div>
          )}
        </nav>
      </div>

      <form
        onSubmit={onSearch}
        className="md:hidden px-4 pb-3 relative -mt-1"
      >
        <Search className="absolute left-7 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
        <Input
          placeholder="Search scripts, games, creators…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </form>
    </header>
  );
}
