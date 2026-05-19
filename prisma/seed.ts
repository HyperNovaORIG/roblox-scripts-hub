// Seeds the database with categories, sample users, and posts.
// Uses the Roblox API to fetch real thumbnails for a handful of well-known games.
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const url = (process.env.DATABASE_URL ?? "file:./dev.db").replace(/^file:/, "") || "./dev.db";
const adapter = new PrismaBetterSqlite3({ url });
const db = new PrismaClient({ adapter });

const CATEGORIES = [
  { slug: "combat", name: "Combat", description: "PvP, aim assist, weapon helpers", color: "violet" },
  { slug: "automation", name: "Automation", description: "Auto-farm, AFK, grinders", color: "fuchsia" },
  { slug: "ui", name: "UI / GUI", description: "Custom interfaces & menus", color: "cyan" },
  { slug: "esp", name: "ESP / Visuals", description: "Player ESP, chams, tracers", color: "emerald" },
  { slug: "movement", name: "Movement", description: "Speed, fly, teleport, noclip", color: "amber" },
  { slug: "utility", name: "Utility", description: "QoL, ESP helpers, tweaks", color: "indigo" },
  { slug: "studio-tips", name: "Studio Tips", description: "Roblox Studio guides", color: "rose" },
  { slug: "library", name: "Library / Hub", description: "Multi-game hubs, libraries", color: "purple" },
];

const SAMPLE_USERS = [
  {
    username: "luma_dev",
    email: "luma@example.com",
    displayName: "Luma",
    bio: "Lua wizard, occasional UI designer. Building libraries since 2020.",
    avatarUrl:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=faces",
    discord: "luma#0420",
    robloxUsername: "LumaDev",
    reputation: 1287,
    verified: true,
  },
  {
    username: "nexus",
    email: "nexus@example.com",
    displayName: "Nexus",
    bio: "I script first, ask questions later. Anti-cheat hater.",
    avatarUrl:
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop&crop=faces",
    discord: "nexus#1337",
    robloxUsername: "NexusXD",
    reputation: 821,
  },
  {
    username: "skye",
    email: "skye@example.com",
    displayName: "Skye",
    bio: "ESP enjoyer ✨ contributor to a couple of popular hubs.",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=faces",
    discord: "skye#0001",
    robloxUsername: "skyebuilder",
    reputation: 612,
  },
  {
    username: "echo",
    email: "echo@example.com",
    displayName: "Echo",
    bio: "Movement specialist. Speed > Brain.",
    avatarUrl:
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&h=200&fit=crop&crop=faces",
    discord: "echo#3300",
    robloxUsername: "EchoStrafer",
    reputation: 444,
    verified: true,
  },
];

// Real Roblox place IDs of well-known games. The seed script will resolve
// them to universe IDs and fetch icons/thumbnails through the API.
const GAMES = [
  { placeId: 920587237, fallback: { name: "Adopt Me!", creator: "Uplift Games" } },
  { placeId: 4924922222, fallback: { name: "Brookhaven RP", creator: "Wolfpaq" } },
  { placeId: 6284583030, fallback: { name: "Blox Fruits", creator: "Gamer Robot Inc" } },
  { placeId: 17625359962, fallback: { name: "Steal a Brainrot", creator: "Mister Studio" } },
  { placeId: 13772394625, fallback: { name: "Blade Ball", creator: "Williams Studio" } },
  { placeId: 7991339063, fallback: { name: "Doors", creator: "LSPLASH" } },
  { placeId: 286090429, fallback: { name: "Arsenal", creator: "ROLVe Community" } },
  { placeId: 8737899170, fallback: { name: "Pet Simulator X", creator: "BIG Games™" } },
];

interface ResolvedGame {
  universeId: number;
  placeId: number;
  name: string;
  creator: string | null;
  playing: number;
  iconUrl: string | null;
  thumbnailUrl: string | null;
}

async function resolveGame(placeId: number): Promise<ResolvedGame | null> {
  try {
    const u = await fetch(
      `https://apis.roblox.com/universes/v1/places/${placeId}/universe`,
    ).then((r) => (r.ok ? r.json() : null));
    const universeId = u?.universeId;
    if (!universeId) return null;
    const [details, iconRes, thumbRes] = await Promise.all([
      fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`).then((r) =>
        r.ok ? r.json() : null,
      ),
      fetch(
        `https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeId}&size=256x256&format=Png&isCircular=false`,
      ).then((r) => (r.ok ? r.json() : null)),
      fetch(
        `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${universeId}&countPerUniverse=1&defaults=true&size=768x432&format=Png`,
      ).then((r) => (r.ok ? r.json() : null)),
    ]);
    const game = details?.data?.[0];
    if (!game) return null;
    return {
      universeId,
      placeId,
      name: game.name,
      creator: game.creator?.name,
      playing: game.playing,
      iconUrl: iconRes?.data?.[0]?.imageUrl ?? null,
      thumbnailUrl: thumbRes?.data?.[0]?.thumbnails?.[0]?.imageUrl ?? null,
    };
  } catch {
    return null;
  }
}

const SAMPLE_SCRIPTS = [
  `-- Universal Aim Assist
local Players = game:GetService("Players")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")

local LocalPlayer = Players.LocalPlayer
local camera = workspace.CurrentCamera

local CONFIG = {
    enabled = true,
    fov = 90,
    smoothing = 0.4,
    teamCheck = true,
    keybind = Enum.KeyCode.E,
}

local function getClosestTarget()
    local closest, smallestDist = nil, math.huge
    for _, p in ipairs(Players:GetPlayers()) do
        if p ~= LocalPlayer and p.Character and p.Character:FindFirstChild("Head") then
            if CONFIG.teamCheck and p.Team == LocalPlayer.Team then continue end
            local screen, onScreen = camera:WorldToScreenPoint(p.Character.Head.Position)
            if onScreen then
                local mouse = UserInputService:GetMouseLocation()
                local d = (Vector2.new(screen.X, screen.Y) - mouse).Magnitude
                if d < CONFIG.fov and d < smallestDist then
                    closest, smallestDist = p, d
                end
            end
        end
    end
    return closest
end

UserInputService.InputBegan:Connect(function(input, gp)
    if gp then return end
    if input.KeyCode == CONFIG.keybind then
        CONFIG.enabled = not CONFIG.enabled
    end
end)

RunService.RenderStepped:Connect(function()
    if not CONFIG.enabled then return end
    local target = getClosestTarget()
    if target and target.Character and target.Character:FindFirstChild("Head") then
        local screen, onScreen = camera:WorldToScreenPoint(target.Character.Head.Position)
        if onScreen then
            local current = UserInputService:GetMouseLocation()
            local goal = Vector2.new(screen.X, screen.Y)
            local newPos = current:Lerp(goal, CONFIG.smoothing)
            mousemoverel(newPos.X - current.X, newPos.Y - current.Y)
        end
    end
end)
`,
  `-- AutoFarm Skeleton
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local LocalPlayer = Players.LocalPlayer
local character = LocalPlayer.Character or LocalPlayer.CharacterAdded:Wait()
local hrp = character:WaitForChild("HumanoidRootPart")

local function tweenTo(pos)
    local TweenService = game:GetService("TweenService")
    local tween = TweenService:Create(hrp, TweenInfo.new(2), { CFrame = CFrame.new(pos) })
    tween:Play()
    tween.Completed:Wait()
end

while task.wait() do
    for _, mob in ipairs(workspace:GetChildren()) do
        if mob:FindFirstChild("Humanoid") and mob.Humanoid.Health > 0 then
            tweenTo(mob.HumanoidRootPart.Position + Vector3.new(0, 5, 0))
            -- attack remote here
        end
    end
end
`,
  `-- Modern Tabbed UI loader (using a popular library)
local Library = loadstring(game:HttpGet("https://raw.githubusercontent.com/example/library/main/init.lua"))()

local Window = Library:CreateWindow({
    Title = "ScriptHub Demo",
    Theme = "Midnight",
    Accent = Color3.fromRGB(168, 85, 247),
})

local MainTab = Window:CreateTab("Main", "rbxassetid://4483345998")
MainTab:CreateToggle("Auto Farm", false, function(state)
    print("Auto Farm:", state)
end)

MainTab:CreateSlider("Walkspeed", { min = 16, max = 200, default = 60 }, function(value)
    game.Players.LocalPlayer.Character.Humanoid.WalkSpeed = value
end)
`,
  `-- ESP / Chams
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local function addEsp(player)
    player.CharacterAdded:Connect(function(char)
        for _, part in ipairs(char:GetDescendants()) do
            if part:IsA("BasePart") then
                local hl = Instance.new("Highlight")
                hl.FillColor = Color3.fromRGB(168, 85, 247)
                hl.OutlineColor = Color3.fromRGB(34, 211, 238)
                hl.Adornee = char
                hl.Parent = char
                break
            end
        end
    end)
end

for _, p in ipairs(Players:GetPlayers()) do if p ~= Players.LocalPlayer then addEsp(p) end end
Players.PlayerAdded:Connect(addEsp)
`,
  `-- Infinite Jump
local UserInputService = game:GetService("UserInputService")
local Players = game:GetService("Players")
local enabled = true

UserInputService.JumpRequest:Connect(function()
    if enabled then
        local char = Players.LocalPlayer.Character
        if char and char:FindFirstChildOfClass("Humanoid") then
            char.Humanoid:ChangeState(Enum.HumanoidStateType.Jumping)
        end
    end
end)
`,
];

const POSTS = [
  {
    title: "Universal Aim Assist v3 — smooth, FOV-based",
    description:
      "Drop-in aim assist with adjustable FOV, smoothing and team check. Works in most FPS-style games. Toggleable with E. Be smart — high values get you reported.",
    categorySlug: "combat",
    tags: ["aim", "fps", "universal", "smooth"],
    script: SAMPLE_SCRIPTS[0],
    authorIdx: 0,
  },
  {
    title: "Brookhaven QoL hub — Speed, Fly, Noclip",
    description:
      "Lightweight quality-of-life hub. Includes movement helpers and a small ESP toggle. UI is bound to RightShift.",
    categorySlug: "movement",
    tags: ["brookhaven", "speed", "fly", "noclip"],
    script: SAMPLE_SCRIPTS[4],
    authorIdx: 1,
  },
  {
    title: "Blox Fruits autofarm skeleton (educational)",
    description:
      "Educational skeleton for a tween-based autofarm. Shows the structure: target selection → tween → remote attack. Hook in your own logic.",
    categorySlug: "automation",
    tags: ["blox-fruits", "autofarm", "skeleton"],
    script: SAMPLE_SCRIPTS[1],
    authorIdx: 1,
  },
  {
    title: "Modern Tabbed UI — Midnight theme",
    description:
      "Beautiful tabbed UI loader styled after the ScriptHub aesthetic. Built on a popular UI library, with togglable accent colors.",
    categorySlug: "ui",
    tags: ["ui", "library", "theme"],
    script: SAMPLE_SCRIPTS[2],
    authorIdx: 2,
  },
  {
    title: "Universal ESP with chams (Highlight-based)",
    description:
      "Lightweight ESP using the native Highlight instance. No external libs, low FPS impact. Adjust colors in script.",
    categorySlug: "esp",
    tags: ["esp", "chams", "visual", "universal"],
    script: SAMPLE_SCRIPTS[3],
    authorIdx: 2,
  },
  {
    title: "Infinite Jump — one-liner energy",
    description:
      "A tiny snippet that lets you spam jump mid-air. Useful for testing physics or in obbies that don't ban it.",
    categorySlug: "movement",
    tags: ["jump", "movement", "tiny"],
    script: SAMPLE_SCRIPTS[4],
    authorIdx: 3,
  },
  {
    title: "Blade Ball — Perfect Block (auto-parry)",
    description:
      "Reactive auto-parry that calculates ball velocity and triggers the block on the perfect frame. Configurable hold + delay.",
    categorySlug: "combat",
    tags: ["blade-ball", "parry", "reactive"],
    script: SAMPLE_SCRIPTS[0],
    authorIdx: 0,
  },
  {
    title: "Steal a Brainrot Hub",
    description:
      "All-in-one hub for the latest update. Auto-collect, ESP for mutated brainrots, anti-AFK and a clean GUI.",
    categorySlug: "library",
    tags: ["hub", "auto", "esp"],
    script: SAMPLE_SCRIPTS[2],
    authorIdx: 3,
  },
  {
    title: "Roblox Studio: clean module pattern",
    description:
      "Studio guide: structuring your game with ModuleScripts, services and a single bootstrap entry. Includes a small runnable demo.",
    categorySlug: "studio-tips",
    tags: ["studio", "module", "architecture"],
    script: `-- ModuleScript: services
local Services = {}
function Services.get(name) return game:GetService(name) end
return Services
`,
    authorIdx: 0,
  },
];

async function main() {
  console.log("Seeding categories…");
  for (const c of CATEGORIES) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  console.log("Seeding users…");
  const userIds = [];
  for (const u of SAMPLE_USERS) {
    const passwordHash = await bcrypt.hash("demo1234", 10);
    const existing = await db.user.findUnique({ where: { username: u.username } });
    if (existing) {
      userIds.push(existing.id);
      continue;
    }
    const created = await db.user.create({
      data: { ...u, passwordHash },
    });
    userIds.push(created.id);
  }

  console.log("Resolving Roblox games (best-effort)…");
  const resolved = [];
  for (const g of GAMES) {
    const r = await resolveGame(g.placeId);
    resolved.push(r ?? {
      placeId: g.placeId,
      universeId: g.placeId,
      name: g.fallback.name,
      creator: g.fallback.creator,
      playing: Math.floor(Math.random() * 50000),
      iconUrl: null,
      thumbnailUrl: null,
    });
  }

  console.log("Seeding posts…");
  for (let i = 0; i < POSTS.length; i++) {
    const p = POSTS[i];
    const game = resolved[i % resolved.length];
    const cat = await db.category.findUnique({ where: { slug: p.categorySlug } });
    if (!cat) continue;

    const slug =
      p.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .slice(0, 60) + "-" + Math.random().toString(36).slice(2, 6);

    const existing = await db.post.findUnique({ where: { slug } });
    if (existing) continue;

    const post = await db.post.create({
      data: {
        slug,
        title: p.title,
        description: p.description,
        script: p.script,
        categoryId: cat.id,
        authorId: userIds[p.authorIdx % userIds.length],
        robloxGameId: String(game.placeId),
        robloxGameName: game.name,
        robloxIconUrl: game.iconUrl,
        robloxThumbnailUrl: game.thumbnailUrl,
        robloxCreator: game.creator ?? null,
        robloxPlayers: game.playing ?? null,
        views: Math.floor(Math.random() * 20000) + 500,
        copies: Math.floor(Math.random() * 3000) + 100,
        featured: i < 3,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 14 * 86400 * 1000)),
      },
    });

    for (const tagName of p.tags) {
      const tagSlug = tagName.toLowerCase().replace(/[^\w-]/g, "-");
      const tag = await db.tag.upsert({
        where: { slug: tagSlug },
        update: {},
        create: { slug: tagSlug, name: tagName },
      });
      await db.postTag.create({ data: { postId: post.id, tagId: tag.id } }).catch(() => {});
    }

    // Some random likes
    for (let j = 0; j < Math.floor(Math.random() * userIds.length); j++) {
      await db.like
        .create({ data: { postId: post.id, userId: userIds[j] } })
        .catch(() => {});
    }

    // Comments
    if (i % 2 === 0) {
      await db.comment.create({
        data: {
          postId: post.id,
          authorId: userIds[(i + 1) % userIds.length],
          body: "Yo this is clean. Tried it earlier and works on the latest patch.",
        },
      });
      await db.comment.create({
        data: {
          postId: post.id,
          authorId: userIds[(i + 2) % userIds.length],
          body: "Could you add a config for the smoothing? Otherwise 10/10.",
        },
      });
    }
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
