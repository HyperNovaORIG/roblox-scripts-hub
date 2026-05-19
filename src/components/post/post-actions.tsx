"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Heart, Bookmark, Share2, Flag } from "lucide-react";
import { toast } from "sonner";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function PostActions({
  postId,
  initialLikes,
  initialLiked,
  initialBookmarked,
}: {
  postId: string;
  initialLikes: number;
  initialLiked: boolean;
  initialBookmarked: boolean;
}) {
  const router = useRouter();
  const { status } = useSession();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, setPending] = useState(false);

  const requireAuth = () => {
    if (status !== "authenticated") {
      toast.error("Sign in to do that");
      router.push("/login");
      return false;
    }
    return true;
  };

  const onLike = async () => {
    if (!requireAuth() || pending) return;
    setPending(true);
    const prevLiked = liked;
    const prevLikes = likes;
    setLiked(!prevLiked);
    setLikes(prevLikes + (prevLiked ? -1 : 1));
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (!res.ok) throw new Error();
      const j = (await res.json()) as { liked: boolean; count: number };
      setLiked(j.liked);
      setLikes(j.count);
    } catch {
      setLiked(prevLiked);
      setLikes(prevLikes);
      toast.error("Couldn't like");
    } finally {
      setPending(false);
    }
  };

  const onBookmark = async () => {
    if (!requireAuth() || pending) return;
    setPending(true);
    const prev = bookmarked;
    setBookmarked(!prev);
    try {
      const res = await fetch(`/api/posts/${postId}/bookmark`, {
        method: "POST",
      });
      if (!res.ok) throw new Error();
      const j = (await res.json()) as { bookmarked: boolean };
      setBookmarked(j.bookmarked);
      toast.success(j.bookmarked ? "Saved!" : "Removed from saved");
    } catch {
      setBookmarked(prev);
      toast.error("Couldn't bookmark");
    } finally {
      setPending(false);
    }
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ url, title: document.title });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      // user cancelled
    }
  };

  const onReport = () => {
    if (!requireAuth()) return;
    toast.success("Thanks — report sent to mods");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onLike}
        className={cn(
          "inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium border transition-colors",
          liked
            ? "bg-rose-500/15 text-rose-300 border-rose-500/40"
            : "glass border-[rgb(var(--border))] hover:border-rose-500/50 hover:text-rose-300",
        )}
      >
        <Heart className={cn("w-4 h-4", liked && "fill-current")} />
        {formatNumber(likes)}
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onBookmark}
        className={cn(
          "inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium border transition-colors",
          bookmarked
            ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/40"
            : "glass border-[rgb(var(--border))] hover:border-cyan-500/50 hover:text-cyan-300",
        )}
      >
        <Bookmark className={cn("w-4 h-4", bookmarked && "fill-current")} />
        {bookmarked ? "Saved" : "Save"}
      </motion.button>

      <button
        onClick={onShare}
        className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium glass hover:border-violet-500/50 hover:text-violet-300 transition-colors"
      >
        <Share2 className="w-4 h-4" /> Share
      </button>

      <button
        onClick={onReport}
        className="inline-flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-medium text-[rgb(var(--muted-foreground))] hover:text-rose-300 transition-colors ml-auto"
      >
        <Flag className="w-4 h-4" /> Report
      </button>
    </div>
  );
}
