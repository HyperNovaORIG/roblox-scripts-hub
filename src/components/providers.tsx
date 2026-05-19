"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        {children}
        <Toaster
          position="bottom-right"
          theme="dark"
          richColors
          toastOptions={{
            classNames: {
              toast:
                "glass-strong !bg-[rgb(var(--card))]/80 !text-[rgb(var(--foreground))] !border-[rgb(var(--border))]",
            },
          }}
        />
      </ThemeProvider>
    </SessionProvider>
  );
}
