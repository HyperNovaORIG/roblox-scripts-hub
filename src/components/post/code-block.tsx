"use client";

import { useState } from "react";
import { Copy, Check, Download, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CodeBlock({
  postId,
  code,
  html,
}: {
  postId: string;
  code: string;
  html: string;
}) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Script copied!");
      fetch(`/api/posts/${postId}/copy`, { method: "POST" }).catch(() => {});
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Copy failed");
    }
  };

  const onDownload = () => {
    const blob = new Blob([code], { type: "text/x-lua" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `script-${postId.slice(0, 8)}.lua`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isLong = code.split("\n").length > 28;

  return (
    <div className="rounded-2xl bg-[#0a0a14] border border-[rgb(var(--border))] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[rgb(var(--border))] flex items-center gap-3 text-xs text-[rgb(var(--muted-foreground))]">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <span className="font-mono">script.lua</span>
        <span className="ml-auto inline-flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={onDownload} className="h-8 px-2">
            <Download className="w-3.5 h-3.5" />
            .lua
          </Button>
          <Button size="sm" onClick={onCopy} className="h-8 px-3">
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </Button>
        </span>
      </div>
      <div
        className={cn(
          "relative overflow-hidden transition-[max-height] duration-300",
          !expanded && isLong && "max-h-[520px]",
          expanded && "max-h-[5000px]",
        )}
      >
        <div
          className="overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {isLong && !expanded && (
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#0a0a14] to-transparent pointer-events-none" />
        )}
      </div>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full py-2.5 border-t border-[rgb(var(--border))] text-xs text-[rgb(var(--muted-foreground))] hover:text-violet-300 inline-flex items-center justify-center gap-1.5 hover:bg-[rgb(var(--muted))]/30 transition-colors"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" /> Collapse
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" /> Show full script
            </>
          )}
        </button>
      )}
    </div>
  );
}
