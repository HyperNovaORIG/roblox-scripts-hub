"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Sparkles, Zap, Upload, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/constants";

export function Hero({
  stats,
}: {
  stats: { posts: number; users: number; copies: number };
}) {
  return (
    <section className="relative overflow-hidden rounded-[28px] glass-strong border border-[rgb(var(--border))]/70 p-6 sm:p-10 lg:p-14 mb-10">
      <div className="particles" />
      <div className="noise" />

      <div className="relative max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium mb-5"
        >
          <Sparkles className="w-3 h-3 text-violet-400" />
          The premium home for Roblox Scripts
          <span className="w-1 h-1 rounded-full bg-[rgb(var(--muted-foreground))]" />
          <span className="text-[rgb(var(--muted-foreground))]">
            v1.0 — public beta
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]"
        >
          Discover, share &{" "}
          <span className="text-gradient">remix Roblox Scripts</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="mt-5 text-base sm:text-lg text-[rgb(var(--muted-foreground))] max-w-2xl leading-relaxed"
        >
          {SITE.description} Built for creators, with Lua syntax highlighting,
          live Roblox game previews, copy-pastable scripts and a community
          that actually ships.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18 }}
          className="mt-7 flex flex-wrap items-center gap-3"
        >
          <Button asChild size="lg">
            <Link href="/upload">
              <Upload className="w-4 h-4" />
              Upload a script
            </Link>
          </Button>
          <Button asChild size="lg" variant="glass">
            <Link href="/trending">
              <Flame className="w-4 h-4 text-rose-400" />
              See what&apos;s trending
              <ArrowRight className="w-4 h-4 opacity-70" />
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-9 grid grid-cols-3 gap-3 max-w-md"
        >
          {[
            { label: "Scripts", value: stats.posts, icon: Zap },
            { label: "Creators", value: stats.users, icon: Sparkles },
            { label: "Copies", value: stats.copies, icon: Flame },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="glass rounded-2xl px-4 py-3 flex flex-col gap-1"
            >
              <Icon className="w-4 h-4 text-violet-400" />
              <div className="text-xl font-bold tabular-nums">
                {value.toLocaleString()}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
