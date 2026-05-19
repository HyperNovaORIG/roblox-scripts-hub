import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "accent" | "danger" | "muted";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default:
      "bg-violet-500/15 text-violet-300 border border-violet-500/30",
    outline:
      "bg-transparent text-[rgb(var(--foreground))] border border-[rgb(var(--border))]",
    accent:
      "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30",
    danger:
      "bg-rose-500/15 text-rose-300 border border-rose-500/30",
    muted:
      "bg-[rgb(var(--muted))]/60 text-[rgb(var(--muted-foreground))] border border-[rgb(var(--border))]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium leading-none",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
