import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { sanitizeUsername } from "@/lib/utils";

const SignupSchema = z.object({
  username: z.string().min(3).max(24),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  displayName: z.string().max(60).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 },
    );
  }
  const { username, email, password, displayName } = parsed.data;
  const cleanUsername = sanitizeUsername(username);
  if (!cleanUsername) {
    return NextResponse.json(
      { error: "Username must contain letters, numbers, _ or -" },
      { status: 422 },
    );
  }
  const lowerEmail = email.trim().toLowerCase();
  const existing = await db.user.findFirst({
    where: {
      OR: [{ username: cleanUsername }, { email: lowerEmail }],
    },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Username or email already taken" },
      { status: 409 },
    );
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await db.user.create({
    data: {
      username: cleanUsername,
      email: lowerEmail,
      passwordHash,
      displayName: displayName ?? cleanUsername,
    },
  });
  return NextResponse.json({ id: user.id, username: user.username });
}
