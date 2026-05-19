// Roblox public API helpers. All requests are server-side to avoid CORS.

export interface RobloxGameInfo {
  universeId: number;
  placeId: number;
  name: string;
  description: string;
  creatorName: string;
  creatorId: number;
  creatorType: string;
  playing: number;
  visits: number;
  maxPlayers: number;
  iconUrl: string | null;
  thumbnailUrl: string | null;
}

const cache = new Map<string, { value: RobloxGameInfo; expires: number }>();
const CACHE_TTL_MS = 1000 * 60 * 5; // 5 min

async function safeFetch<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "RobloxScriptsHub/1.0" },
      // Next.js fetch caching: short cache so live counts can update
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function placeIdToUniverseId(placeId: number): Promise<number | null> {
  const data = await safeFetch<{ universeId: number }>(
    `https://apis.roblox.com/universes/v1/places/${placeId}/universe`,
  );
  return data?.universeId ?? null;
}

interface UniverseGame {
  id: number;
  rootPlaceId: number;
  name: string;
  description: string;
  creator: { id: number; name: string; type: string };
  playing: number;
  visits: number;
  maxPlayers: number;
}

async function fetchGameDetails(universeId: number): Promise<UniverseGame | null> {
  const data = await safeFetch<{ data: UniverseGame[] }>(
    `https://games.roblox.com/v1/games?universeIds=${universeId}`,
  );
  return data?.data?.[0] ?? null;
}

async function fetchGameIcon(universeId: number): Promise<string | null> {
  const data = await safeFetch<{
    data: { imageUrl: string; state: string }[];
  }>(
    `https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeId}&size=256x256&format=Png&isCircular=false`,
  );
  const item = data?.data?.[0];
  return item?.state === "Completed" ? item.imageUrl : null;
}

async function fetchGameThumbnail(universeId: number): Promise<string | null> {
  const data = await safeFetch<{
    data: { thumbnails: { imageUrl: string; state: string }[] }[];
  }>(
    `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${universeId}&countPerUniverse=1&defaults=true&size=768x432&format=Png`,
  );
  const item = data?.data?.[0]?.thumbnails?.[0];
  return item?.state === "Completed" ? item.imageUrl : null;
}

/**
 * Look up a Roblox game by its place ID OR universe ID.
 * The caller passes whatever ID the user provided as a string; we try both.
 */
export async function getRobloxGameInfo(
  rawId: string | number,
): Promise<RobloxGameInfo | null> {
  const idStr = String(rawId).trim();
  if (!/^\d+$/.test(idStr)) return null;

  const cached = cache.get(idStr);
  if (cached && cached.expires > Date.now()) return cached.value;

  const numericId = Number(idStr);

  // Try as universeId first
  let game = await fetchGameDetails(numericId);
  let universeId = numericId;

  // If that fails, treat it as placeId and resolve
  if (!game) {
    const resolved = await placeIdToUniverseId(numericId);
    if (!resolved) return null;
    universeId = resolved;
    game = await fetchGameDetails(resolved);
    if (!game) return null;
  }

  const [iconUrl, thumbnailUrl] = await Promise.all([
    fetchGameIcon(universeId),
    fetchGameThumbnail(universeId),
  ]);

  const info: RobloxGameInfo = {
    universeId,
    placeId: game.rootPlaceId,
    name: game.name,
    description: game.description ?? "",
    creatorName: game.creator?.name ?? "Unknown",
    creatorId: game.creator?.id ?? 0,
    creatorType: game.creator?.type ?? "User",
    playing: game.playing ?? 0,
    visits: game.visits ?? 0,
    maxPlayers: game.maxPlayers ?? 0,
    iconUrl,
    thumbnailUrl,
  };

  cache.set(idStr, { value: info, expires: Date.now() + CACHE_TTL_MS });
  return info;
}
