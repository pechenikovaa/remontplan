import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "../../lib/prisma";

// Проверяем сессию и получаем идентификатор пользователя
async function getUserId(request: NextRequest): Promise<string | null> {
  const token = request.cookies.get("session")?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) {
    return null;
  }

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

// Получаем избранное текущего пользователя
export async function GET(request: NextRequest) {
  const userId = await getUserId(request);

  if (!userId) {
    return NextResponse.json(
      { message: "Необходимо войти в аккаунт" },
      { status: 401 },
    );
  }

  const favorites = await prisma.favoriteInterior.findMany({
    where: { userId },
    select: { interiorId: true },
  });

  return NextResponse.json({
    interiorIds: favorites.map((favorite) => favorite.interiorId),
  });
}

// Добавляем интерьер в избранное
export async function POST(request: NextRequest) {
  const userId = await getUserId(request);

  if (!userId) {
    return NextResponse.json(
      { message: "Необходимо войти в аккаунт" },
      { status: 401 },
    );
  }

  let body: { interiorId?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Некорректный формат запроса" },
      { status: 400 },
    );
  }

  if (typeof body.interiorId !== "string" || !body.interiorId.trim()) {
    return NextResponse.json(
      { message: "Не указан интерьер" },
      { status: 400 },
    );
  }

  const interior = await prisma.interior.findUnique({
    where: { id: body.interiorId },
    select: { id: true },
  });

  if (!interior) {
    return NextResponse.json(
      { message: "Интерьер не найден" },
      { status: 404 },
    );
  }

  await prisma.favoriteInterior.upsert({
    where: {
      userId_interiorId: {
        userId,
        interiorId: interior.id,
      },
    },
    update: {},
    create: {
      userId,
      interiorId: interior.id,
    },
  });

  return NextResponse.json({ success: true });
}

// Удаляем интерьер из избранного
export async function DELETE(request: NextRequest) {
  const userId = await getUserId(request);

  if (!userId) {
    return NextResponse.json(
      { message: "Необходимо войти в аккаунт" },
      { status: 401 },
    );
  }

  let body: { interiorId?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Некорректный формат запроса" },
      { status: 400 },
    );
  }

  if (typeof body.interiorId !== "string" || !body.interiorId.trim()) {
    return NextResponse.json(
      { message: "Не указан интерьер" },
      { status: 400 },
    );
  }

  await prisma.favoriteInterior.deleteMany({
    where: {
      userId,
      interiorId: body.interiorId,
    },
  });

  return NextResponse.json({ success: true });
}