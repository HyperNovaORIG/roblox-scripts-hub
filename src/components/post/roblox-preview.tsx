"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Eye, Loader2, AlertCircle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

export interface RobloxPreviewData {
  universeId: number;
  placeId: number;
  name: string;
  description: string;
  creatorName: string;
  playing: number;
  visits: number;
  iconUrl: string | null;
  thumbnailUrl: string | null;
}

export function useRobloxPreview(gameId: string) {
  const [data, setData] = useState<RobloxPreviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const clean = gameId.trim();
    if (!/^\d{5,}$/.test(clean)) {
      setData(null);
      setError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

    const t = setTimeout(() => {
      fetch(`/api/roblox/${clean}`)
        .then(async (r) => {
          if (cancelled) return;
          if (!r.ok) {
            const j = await r.json().catch(() => ({}));
            setError(j.error ?? "Could not find that game");
            setData(null);
          } else {
            const j = (await r.json()) as RobloxPreviewData;
            setData(j);
          }
        })
        .catch(() => {
          if (!cancelled) setError("Network error");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [gameId]);

  return { data, loading, error };
}

export function RobloxPreview({ gameId }: { gameId: string }) {
  const { data, loading, error } = useRobloxPreview(gameId);
  return (
    <div className="glass rounded-2xl overflow-hidden border border-[rgb(var(--border))]/60 min-h-[140px]">
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 flex items-center gap-3 text-sm text-[rgb(var(--muted-foreground))]"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            Fetching game from Roblox API…
          </motion.div>
        )}
        {!loading && error && (
          <motion.div
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 flex items-center gap-3 text-sm text-rose-300"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}
        {!loading && !error && !data && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 text-sm text-[rgb(var(--muted-foreground))]"
          >
            Paste any Roblox game (Place or Universe) ID to fetch live game
            data. Example: <code className="px-1.5 py-0.5 rounded bg-[rgb(var(--muted))]/60">920587237</code>
          </motion.div>
        )}
        {!loading && !error && data && (
          <motion.div
            key={data.universeId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col sm:flex-row gap-0"
          >
            <div className="relative sm:w-1/2 aspect-[16/9] bg-black">
              {data.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.thumbnailUrl}
                  alt={data.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-white/40 text-xs">
                  No thumbnail
                </div>
              )}
            </div>
            <div className="flex-1 p-5 flex flex-col gap-2 min-w-0">
              <div className="flex items-center gap-3">
                {data.iconUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.iconUrl}
                    alt={data.name}
                    className="w-12 h-12 rounded-xl object-cover shadow-md"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-semibold truncate">{data.name}</div>
                  <div className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                    by {data.creatorName}
                  </div>
                </div>
              </div>
              <p className="text-xs text-[rgb(var(--muted-foreground))] line-clamp-3">
                {data.description || "No description."}
              </p>
              <div className="flex items-center gap-4 text-xs font-medium mt-1">
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <Users className="w-3.5 h-3.5" />
                  {formatNumber(data.playing)} playing
                </span>
                <span className="inline-flex items-center gap-1.5 text-cyan-300">
                  <Eye className="w-3.5 h-3.5" />
                  {formatNumber(data.visits)} visits
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
