"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Upload as UploadIcon,
  Loader2,
  Plus,
  X,
  Link as LinkIcon,
  Image as ImageIcon,
  Hash,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RobloxPreview } from "@/components/post/roblox-preview";
import { CATEGORIES } from "@/lib/constants";

export default function UploadPage() {
  const router = useRouter();
  const { status } = useSession();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [script, setScript] = useState("");
  const [gameId, setGameId] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0].slug);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [screenshotInput, setScreenshotInput] = useState("");
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [links, setLinks] = useState<{ label: string; url: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (status === "loading") {
    return (
      <div className="grid place-items-center min-h-[60vh] text-[rgb(var(--muted-foreground))]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }
  if (status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-2xl font-bold mb-2">Sign in to upload</h1>
        <p className="text-[rgb(var(--muted-foreground))] mb-6">
          You need an account to share scripts with the community.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <a href="/login?callbackUrl=/upload">Sign in</a>
          </Button>
          <Button asChild variant="secondary">
            <a href="/signup">Create account</a>
          </Button>
        </div>
      </div>
    );
  }

  const addTag = () => {
    const t = tagInput.trim().replace(/[#,]/g, "");
    if (t && tags.length < 8 && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput("");
  };

  const addScreenshot = () => {
    try {
      const url = new URL(screenshotInput.trim());
      if (screenshots.length < 6) {
        setScreenshots([...screenshots, url.toString()]);
        setScreenshotInput("");
      }
    } catch {
      toast.error("Invalid URL");
    }
  };

  const addLink = () => {
    try {
      const url = new URL(linkUrl.trim());
      if (linkLabel.trim() && links.length < 5) {
        setLinks([...links, { label: linkLabel.trim(), url: url.toString() }]);
        setLinkUrl("");
        setLinkLabel("");
      }
    } catch {
      toast.error("Invalid URL");
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      toast.error("Title is too short");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Description is too short");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          script: script || undefined,
          robloxGameId: gameId.trim() || undefined,
          categorySlug: category,
          tags,
          screenshots,
          links,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error ?? "Upload failed");
        return;
      }
      const data = (await res.json()) as { slug: string };
      toast.success("Posted!");
      router.push(`/post/${data.slug}`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Upload <span className="text-gradient">a script</span>
        </h1>
        <p className="text-[rgb(var(--muted-foreground))] mt-2">
          Drop your Lua, link a Roblox game, add tags. We&apos;ll fetch the
          thumbnail and live player count for you.
        </p>
      </motion.div>

      <form onSubmit={onSubmit} className="mt-8 grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6 min-w-0">
          <div className="glass rounded-2xl p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Blade Ball — Perfect Block (AutoParry)"
                maxLength={120}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                Description
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this script do? How to use it? Any keybinds, configs, anti-cheat warnings…"
                maxLength={2000}
                required
                rows={5}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]/60 backdrop-blur-md px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
                  Roblox Game ID (Place or Universe)
                </label>
                <Input
                  value={gameId}
                  onChange={(e) =>
                    setGameId(e.target.value.replace(/[^\d]/g, ""))
                  }
                  placeholder="e.g. 920587237"
                  inputMode="numeric"
                />
              </div>
            </div>
          </div>

          {gameId.length >= 5 && (
            <div>
              <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))] mb-2 ml-1">
                Live Roblox preview
              </div>
              <RobloxPreview gameId={gameId} />
            </div>
          )}

          <div className="glass rounded-2xl p-6">
            <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
              Lua script
            </label>
            <div className="rounded-xl bg-[#0a0a14] border border-[rgb(var(--border))] overflow-hidden">
              <div className="px-4 py-2 border-b border-[rgb(var(--border))] flex items-center gap-2 text-xs text-[rgb(var(--muted-foreground))]">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span className="ml-2 font-mono">script.lua</span>
              </div>
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder={`-- Paste your Lua here\nlocal Players = game:GetService("Players")\nlocal LocalPlayer = Players.LocalPlayer\nprint("Hello, " .. LocalPlayer.Name)`}
                className="w-full font-mono text-sm bg-transparent text-emerald-100 px-4 py-3 min-h-[260px] resize-y focus:outline-none placeholder:text-white/30"
                spellCheck={false}
              />
            </div>
            <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-2">
              Code is rendered with syntax highlighting on the post page.
              Don&apos;t paste raw secrets or webhooks.
            </p>
          </div>

          <div className="glass rounded-2xl p-6">
            <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] mb-1.5 block">
              <Hash className="w-3 h-3 inline mr-1 -mt-0.5" />
              Tags <span className="opacity-60">({tags.length}/8)</span>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {tags.map((t) => (
                <Badge
                  key={t}
                  variant="default"
                  className="pl-2 pr-1 py-1 gap-1 cursor-default"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((x) => x !== t))}
                    className="hover:text-rose-300 ml-0.5"
                    aria-label={`Remove tag ${t}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add a tag and press Enter"
                className="flex-1 min-w-[160px] bg-transparent text-sm focus:outline-none placeholder:text-[rgb(var(--muted-foreground))]"
              />
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-3">
            <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] block">
              <ImageIcon className="w-3 h-3 inline mr-1 -mt-0.5" />
              Screenshot URLs <span className="opacity-60">({screenshots.length}/6)</span>
            </label>
            <div className="flex gap-2">
              <Input
                value={screenshotInput}
                onChange={(e) => setScreenshotInput(e.target.value)}
                placeholder="https://i.imgur.com/example.png"
              />
              <Button type="button" variant="secondary" onClick={addScreenshot}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {screenshots.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {screenshots.map((s) => (
                  <div
                    key={s}
                    className="relative aspect-video rounded-lg overflow-hidden bg-black group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setScreenshots(screenshots.filter((x) => x !== s))
                      }
                      className="absolute top-1 right-1 w-6 h-6 grid place-items-center rounded-md bg-black/70 text-white opacity-0 group-hover:opacity-100"
                      aria-label="Remove screenshot"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass rounded-2xl p-6 space-y-3">
            <label className="text-xs font-medium text-[rgb(var(--muted-foreground))] block">
              <LinkIcon className="w-3 h-3 inline mr-1 -mt-0.5" />
              Useful links <span className="opacity-60">({links.length}/5)</span>
            </label>
            <div className="grid sm:grid-cols-[1fr_2fr_auto] gap-2">
              <Input
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="Label"
              />
              <Input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://…"
              />
              <Button type="button" variant="secondary" onClick={addLink}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {links.length > 0 && (
              <div className="space-y-1.5">
                {links.map((l) => (
                  <div
                    key={l.url}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[rgb(var(--muted))]/40 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-medium">{l.label}</div>
                      <div className="text-[11px] text-[rgb(var(--muted-foreground))] truncate">
                        {l.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLinks(links.filter((x) => x.url !== l.url))}
                      className="text-rose-300 hover:text-rose-200 p-1"
                      aria-label="Remove link"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="glass rounded-2xl p-6 space-y-3">
            <div className="text-xs uppercase tracking-wider text-[rgb(var(--muted-foreground))]">
              Publishing
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <UploadIcon className="w-4 h-4" />
                  Publish post
                </>
              )}
            </Button>
            <p className="text-xs text-[rgb(var(--muted-foreground))]">
              By posting, you confirm you have the rights to share this content
              and follow community rules.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 text-xs text-[rgb(var(--muted-foreground))] space-y-2">
            <div className="font-semibold text-[rgb(var(--foreground))]">
              Tips
            </div>
            <ul className="space-y-1.5 list-disc list-inside">
              <li>Add the Roblox Game ID for a beautiful preview.</li>
              <li>Use clear tags so people can find it.</li>
              <li>Markdown is supported in descriptions.</li>
              <li>Be honest about anti-cheat risks.</li>
            </ul>
          </div>
        </aside>
      </form>
    </div>
  );
}
