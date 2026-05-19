import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { SITE } from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "Roblox",
    "Roblox Scripts",
    "Lua",
    "Scripting",
    "Hub",
    "Community",
    "Exploits",
    "Dev tools",
  ],
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  metadataBase: new URL("http://localhost:3000"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090e" },
    { media: "(prefers-color-scheme: light)", color: "#fafafc" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[rgb(var(--border))]/60 mt-16">
            <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[rgb(var(--muted-foreground))]">
              <div>
                © {new Date().getFullYear()} {SITE.name}. Built for the Roblox community.
              </div>
              <div className="flex items-center gap-4">
                <a className="hover:text-[rgb(var(--foreground))]" href="#">Terms</a>
                <a className="hover:text-[rgb(var(--foreground))]" href="#">Privacy</a>
                <a className="hover:text-[rgb(var(--foreground))]" href="#">DMCA</a>
                <a className="hover:text-[rgb(var(--foreground))]" href="#">Discord</a>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
