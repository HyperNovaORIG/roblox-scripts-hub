"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Avatar({
  src,
  alt,
  fallback,
  size = 40,
  className,
}: {
  src?: string | null;
  alt?: string;
  fallback: string;
  size?: number;
  className?: string;
}) {
  const [errored, setErrored] = React.useState(false);
  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center rounded-full overflow-hidden font-semibold uppercase tracking-tight",
        "bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-white",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {src && !errored ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? fallback}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <span>{fallback.slice(0, 2)}</span>
      )}
    </div>
  );
}
