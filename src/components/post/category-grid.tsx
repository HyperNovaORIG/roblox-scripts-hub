"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Swords,
  Bot,
  Layout,
  Eye,
  Zap,
  Wrench,
  GraduationCap,
  Library,
} from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

const ICONS = { Swords, Bot, Layout, Eye, Zap, Wrench, GraduationCap, Library };

export function CategoryGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {CATEGORIES.map((c, i) => {
        const Icon = ICONS[c.icon as keyof typeof ICONS] ?? Library;
        return (
          <motion.div
            key={c.slug}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
          >
            <Link
              href={`/category/${c.slug}`}
              className="group relative block rounded-2xl glass p-4 overflow-hidden hover:border-violet-500/40 transition-all hover:-translate-y-0.5"
            >
              <div
                className={`absolute -top-12 -right-12 w-28 h-28 rounded-full bg-gradient-to-br ${c.color} opacity-25 blur-2xl transition-all group-hover:opacity-50 group-hover:scale-110`}
              />
              <div
                className={`relative w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} grid place-items-center text-white shadow-lg mb-3`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative font-semibold text-sm">{c.name}</div>
              <div className="relative text-xs text-[rgb(var(--muted-foreground))] mt-0.5 line-clamp-1">
                {c.description}
              </div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
