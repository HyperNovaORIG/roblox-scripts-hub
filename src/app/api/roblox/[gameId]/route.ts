import { NextResponse } from "next/server";
import { getRobloxGameInfo } from "@/lib/roblox";

export async function GET(
  _req: Request,
  context: { params: Promise<{ gameId: string }> },
) {
  const { gameId } = await context.params;
  const info = await getRobloxGameInfo(gameId);
  if (!info) {
    return NextResponse.json(
      { error: "Game not found. Make sure the ID is a Place or Universe ID." },
      { status: 404 },
    );
  }
  return NextResponse.json(info);
}
