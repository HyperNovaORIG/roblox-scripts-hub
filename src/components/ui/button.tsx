"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--primary))] focus-visible:ring-offset-2 focus-visible:ring-offset-[rgb(var(--background))] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-white shadow-[0_8px_30px_rgba(168,85,247,0.35)] hover:shadow-[0_10px_40px_rgba(168,85,247,0.55)] hover:-translate-y-[1px] btn-shine",
        secondary:
          "bg-[rgb(var(--card))]/70 border border-[rgb(var(--border))] backdrop-blur-md text-[rgb(var(--foreground))] hover:bg-[rgb(var(--card))]/90 hover:border-violet-500/40",
        ghost:
          "text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))]/60",
        outline:
          "border border-[rgb(var(--border))] bg-transparent hover:bg-[rgb(var(--muted))]/40 hover:border-violet-500/60",
        danger:
          "bg-gradient-to-br from-rose-600 to-pink-600 text-white shadow-[0_8px_30px_rgba(244,63,94,0.35)] hover:shadow-[0_10px_40px_rgba(244,63,94,0.5)]",
        glass:
          "glass text-[rgb(var(--foreground))] hover:border-violet-500/40",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3 text-xs rounded-lg",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
