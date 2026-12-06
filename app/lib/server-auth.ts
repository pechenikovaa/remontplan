import { jwtVerify } from "jose";
import type { NextRequest } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function getCurrentUserId(
  request: NextRequest,
): Promise<string | null> {
  const token = request.cookies.get("session")?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) {
    return null;
  }

  let userId: string;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (typeof payload.sub !== "string") {
      return null;
    }

    userId = payload.sub;
  } catch {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  return user?.id ?? null;
}