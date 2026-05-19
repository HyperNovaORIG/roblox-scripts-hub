import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id: postId } = await context.params;

  const existing = await db.bookmark.findUnique({
    where: { postId_userId: { postId, userId: session.user.id } },
  });

  if (existing) {
    await db.bookmark.delete({
      where: { postId_userId: { postId, userId: session.user.id } },
    });
  } else {
    await db.bookmark.create({ data: { postId, userId: session.user.id } });
  }

  return NextResponse.json({ bookmarked: !existing });
}
