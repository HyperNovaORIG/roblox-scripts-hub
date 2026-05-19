"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { timeAgo } from "@/lib/utils";

interface Author {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface CommentItem {
  id: string;
  body: string;
  createdAt: string | Date;
  author: Author;
  replies?: CommentItem[];
}

export function Comments({
  postId,
  initial,
}: {
  postId: string;
  initial: CommentItem[];
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [comments, setComments] = useState<CommentItem[]>(initial);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "authenticated") {
      toast.error("Sign in to comment");
      router.push("/login");
      return;
    }
    const body = text.trim();
    if (body.length < 1) return;
    setPending(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { comment: CommentItem };
      setComments([data.comment, ...comments]);
      setText("");
    } catch {
      toast.error("Couldn't post comment");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-lg font-semibold">
        <MessageSquare className="w-5 h-5 text-violet-400" />
        Comments
        <span className="text-sm text-[rgb(var(--muted-foreground))] font-normal">
          ({comments.length})
        </span>
      </div>

      <form onSubmit={submit} className="glass rounded-2xl p-4">
        <div className="flex gap-3">
          <Avatar
            src={session?.user?.avatarUrl ?? null}
            fallback={session?.user?.username ?? "U"}
            size={36}
          />
          <div className="flex-1 space-y-2">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                status === "authenticated"
                  ? "Drop a comment, ask a question, or share an improvement…"
                  : "Sign in to comment"
              }
              rows={3}
              disabled={status !== "authenticated"}
              maxLength={2000}
            />
            <div className="flex items-center justify-between">
              <div className="text-xs text-[rgb(var(--muted-foreground))]">
                {text.length}/2000
              </div>
              <Button type="submit" size="sm" disabled={pending || !text.trim()}>
                {pending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" /> Post
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {comments.length === 0 && (
            <div className="text-sm text-[rgb(var(--muted-foreground))] text-center py-8 glass rounded-2xl">
              No comments yet. Be the first to drop your thoughts.
            </div>
          )}
          {comments.map((c) => (
            <motion.div
              key={c.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass rounded-2xl p-4 flex gap-3"
            >
              <Avatar
                src={c.author.avatarUrl}
                fallback={c.author.username}
                size={36}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-sm">
                  <Link
                    href={`/u/${c.author.username}`}
                    className="font-semibold hover:text-violet-300"
                  >
                    {c.author.displayName ?? c.author.username}
                  </Link>
                  <span className="text-xs text-[rgb(var(--muted-foreground))]">
                    @{c.author.username} · {timeAgo(c.createdAt)}
                  </span>
                </div>
                <p className="text-sm mt-1 whitespace-pre-wrap break-words">
                  {c.body}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
