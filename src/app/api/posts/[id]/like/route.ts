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

  const existing = await db.like.findUnique({
    where: { postId_userId: { postId, userId: session.user.id } },
  });

  if (existing) {
    await db.like.delete({
      where: { postId_userId: { postId, userId: session.user.id } },
    });
  } else {
    await db.like.create({ data: { postId, userId: session.user.id } });
  }

  const count = await db.like.count({ where: { postId } });
  return NextResponse.json({ liked: !existing, count });
}
