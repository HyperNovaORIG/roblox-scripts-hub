export const CATEGORIES = [
  {
    slug: "combat",
    name: "Combat",
    description: "PvP, aim assist, weapon helpers",
    color: "from-rose-500 to-orange-500",
    icon: "Swords",
  },
  {
    slug: "automation",
    name: "Automation",
    description: "Auto-farm, AFK, grinders",
    color: "from-violet-500 to-fuchsia-500",
    icon: "Bot",
  },
  {
    slug: "ui",
    name: "UI / GUI",
    description: "Custom interfaces & menus",
    color: "from-cyan-500 to-sky-500",
    icon: "Layout",
  },
  {
    slug: "esp",
    name: "ESP / Visuals",
    description: "Player ESP, chams, tracers",
    color: "from-emerald-500 to-teal-500",
    icon: "Eye",
  },
  {
    slug: "movement",
    name: "Movement",
    description: "Speed, fly, teleport, noclip",
    color: "from-amber-500 to-yellow-500",
    icon: "Zap",
  },
  {
    slug: "utility",
    name: "Utility",
    description: "QoL, ESP helpers, tweaks",
    color: "from-indigo-500 to-violet-500",
    icon: "Wrench",
  },
  {
    slug: "studio-tips",
    name: "Studio Tips",
    description: "Roblox Studio guides",
    color: "from-pink-500 to-rose-500",
    icon: "GraduationCap",
  },
  {
    slug: "library",
    name: "Library / Hub",
    description: "Multi-game hubs, libraries",
    color: "from-purple-500 to-indigo-600",
    icon: "Library",
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const GENRES = [
  "Adventure",
  "Combat",
  "FPS",
  "Horror",
  "Obby",
  "Roleplay",
  "RPG",
  "Simulator",
  "Sports",
  "Tycoon",
  "All Genres",
];

export const SITE = {
  name: "ScriptHub",
  tagline: "Roblox Scripts, reimagined.",
  description:
    "A modern community to share, discover and remix Roblox scripts. Premium UI, real-time previews, Lua syntax highlighting and more.",
};
