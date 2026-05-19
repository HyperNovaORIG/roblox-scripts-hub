"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]/60 backdrop-blur-md px-4 py-2 text-sm placeholder:text-[rgb(var(--muted-foreground))]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 focus-visible:border-violet-500/60",
        "disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--card))]/60 backdrop-blur-md px-4 py-3 text-sm placeholder:text-[rgb(var(--muted-foreground))]",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 focus-visible:border-violet-500/60",
      "disabled:cursor-not-allowed disabled:opacity-50 transition-colors min-h-[100px] resize-y",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
