// Добавляет проект в избранное текущего пользователя или удаляет его оттуда.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/server-auth";

// В Next.js 16 параметры маршрута передаются как Promise.
type RouteContext = {
  params: Promise<{ placeId: string }>;
};

// Добавляет существующий проект в избранное.
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    // Получаем пользователя из проверенной сессионной cookie.
    const userId = await getCurrentUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: "Для изменения избранного войдите в аккаунт." },
        { status: 401 },
      );
    }

    // Получаем ID проекта из URL.
    const { placeId } = await context.params;

    // Проверяем, что проект существует.
    const place = await prisma.place.findUnique({
      where: { id: placeId },
      select: { id: true },
    });

    if (!place) {
      return NextResponse.json(
        { error: "Проект не найден." },
        { status: 404 },
      );
    }

    // Создаём связь избранного; повторный запрос не создаст дубликат.
    await prisma.favoritePlace.upsert({
      where: {
        userId_placeId: {
          userId,
          placeId: place.id,
        },
      },
      update: {},
      create: {
        userId,
        placeId: place.id,
      },
    });

    // Возвращаем только ID проекта, не раскрывая данные пользователя.
    return NextResponse.json(
      { favorite: { placeId: place.id } },
      { status: 201 },
    );
  } catch (error) {
    // Подробности ошибки остаются в серверном логе.
    console.error("Ошибка при добавлении проекта в избранное:", error);

    return NextResponse.json(
      { error: "Не удалось добавить проект в избранное." },
      { status: 500 },
    );
  }
}

// Удаляет существующий проект из избранного текущего пользователя.
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    // Получаем пользователя из проверенной сессионной cookie.
    const userId = await getCurrentUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: "Для изменения избранного войдите в аккаунт." },
        { status: 401 },
      );
    }

    // Получаем ID проекта из URL.
    const { placeId } = await context.params;

    // Проверяем, что проект существует.
    const place = await prisma.place.findUnique({
      where: { id: placeId },
      select: { id: true },
    });

    if (!place) {
      return NextResponse.json(
        { error: "Проект не найден." },
        { status: 404 },
      );
    }

    // Удаляем только связь текущего пользователя с этим проектом.
    const result = await prisma.favoritePlace.deleteMany({
      where: {
        userId,
        placeId: place.id,
      },
    });

    // Если связи не было, deleted будет равен 0.
    return NextResponse.json({ deleted: result.count });
  } catch (error) {
    // Подробности ошибки остаются в серверном логе.
    console.error("Ошибка при удалении проекта из избранного:", error);

    return NextResponse.json(
      { error: "Не удалось удалить проект из избранного." },
      { status: 500 },
    );
  }
}