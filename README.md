# ScriptHub — Roblox Scripts, reimagined.

A modern, premium, full-stack community platform for Roblox scripters. Built with Next.js 16, TypeScript, Prisma, Tailwind v4 and Framer Motion. Dark/light themes, glassmorphism, live Roblox game previews, Lua syntax highlighting, comments, likes, bookmarks, profiles, and more.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** SQLite via Prisma 7 + `@prisma/adapter-better-sqlite3` (swap to Postgres for prod)
- **Auth:** NextAuth (Credentials, JWT sessions)
- **UI:** Tailwind CSS v4, Framer Motion, Lucide icons, custom glassmorphic system
- **Code highlighting:** Shiki (Lua)
- **Validation:** Zod
- **Toasts:** Sonner

## Features

- Beautiful glassmorphic hero, trending / recent / popular sections, category grid
- Post cards with game thumbnail, icon, live player count, tags, author, stats
- **Live Roblox API preview** when uploading: paste a Place or Universe ID and we fetch name, creator, icon, thumbnail, and live `playing` count
- Post detail page with cinematic header, Lua-highlighted code, copy/download buttons, expand/collapse, screenshots, useful links, related posts, author info
- Comments, likes, bookmarks (saved scripts) — all with optimistic UI
- User profiles with banner, avatar, bio, stats, badges
- Search page with sort + category + genre + author/tag filters
- Sitemap, robots, OG metadata
- Dark / light theme toggle with smooth transitions
- Mobile-first responsive layout, custom scrollbars, animated particles, gradient borders

## Getting started

```bash
# 1. Install deps (prisma generate runs as postinstall)
npm install

# 2. Push schema to SQLite and seed sample data
npm run db:push
npm run db:seed

# 3. Dev server
npm run dev
```

Visit http://localhost:3000

### Demo accounts

The seed creates a few demo users — all with password **`demo1234`**:

| Username  | Role           |
| --------- | -------------- |
| luma_dev  | Featured dev   |
| nexus     | Contributor    |
| skye      | Contributor    |
| echo      | Verified dev   |

### Scripts

| Command            | What it does                                    |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Dev server                                       |
| `npm run build`    | Prisma generate + db push + Next build           |
| `npm run start`    | Production server                                |
| `npm run lint`     | ESLint                                           |
| `npm run typecheck`| `tsc --noEmit`                                   |
| `npm run db:push`  | Sync schema to DB                                |
| `npm run db:seed`  | Seed categories, users, posts                    |

## Roblox API

`src/lib/roblox.ts` calls the public Roblox endpoints with a 5-minute in-memory cache:

- `apis.roblox.com/universes/v1/places/{placeId}/universe` (resolve placeId → universeId)
- `games.roblox.com/v1/games?universeIds=…` (name, description, creator, player count)
- `thumbnails.roblox.com/v1/games/icons` (icon)
- `thumbnails.roblox.com/v1/games/multiget/thumbnails` (cover thumbnail)

It accepts either a Place ID or a Universe ID and returns a normalised `RobloxGameInfo`. Errors return `null` — never throws.

## Project layout

```
src/
├── app/                # Routes (App Router)
│   ├── api/            # REST endpoints (posts, likes, comments, auth, roblox)
│   ├── category/       # /category/[slug]
│   ├── post/           # /post/[slug]
│   ├── u/              # /u/[username]
│   ├── upload/         # New-post flow with live preview
│   ├── search/         # Filterable search
│   ├── trending/       # Trending posts
│   ├── bookmarks/      # Saved scripts (auth required)
│   ├── login/, signup/ # Auth
│   ├── sitemap.ts, robots.ts
│   └── globals.css     # Design system
├── components/
│   ├── layout/         # Navbar, sidebar
│   ├── post/           # Hero, card, grid, preview, code block, comments
│   ├── ui/             # Button, input, badge, avatar
│   └── providers.tsx
├── lib/
│   ├── auth.ts         # NextAuth config
│   ├── db.ts           # Prisma client (with adapter)
│   ├── roblox.ts       # Roblox API client + cache
│   ├── queries.ts      # Reusable post / stats queries
│   ├── highlight.ts    # Shiki Lua highlighter
│   ├── constants.ts    # Categories, genres, site info
│   └── utils.ts
└── generated/prisma/   # Prisma client output (gitignored in real deploys)
```

## Notes / what's intentionally simple

- SQLite is used for fast local dev — swap to Postgres + adapter-pg in prod
- File uploads use URL inputs (Imgur, etc.) instead of S3 to keep the PR focused
- Live notifications, WebSockets, AI helper, admin panel, Discord webhook, PWA are
  intentionally left as natural extensions on top of the existing schema
