// Возвращает каталог проектов из PostgreSQL с состоянием избранного текущего пользователя.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/server-auth";

// Каталог зависит от cookie текущего пользователя, поэтому ответ должен формироваться для каждого запроса.
export const dynamic = "force-dynamic";

// Возвращает проекты и признак избранного для текущего пользователя.
export async function GET(request: NextRequest) {
  try {
    // Определяем пользователя по проверенной сервером сессионной cookie.
    const userId = await getCurrentUserId(request);

    // Загружаем проекты и избранное параллельно; гостю возвращаем пустой список избранного.
    const favoritesPromise = userId
      ? prisma.favoritePlace.findMany({
          where: { userId },
          select: { placeId: true },
        })
      : Promise.resolve([]);

    const [places, favorites] = await Promise.all([
      prisma.place.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          title: true,
          summary: true,
          area: true,
          address: true,
          imageUrl: true,
          imageAlt: true,
          latitude: true,
          longitude: true,
        },
      }),
      favoritesPromise,
    ]);

    // Создаём набор ID, чтобы быстро определить избранные проекты.
    const favoriteIds = new Set(favorites.map((favorite) => favorite.placeId));

    // Формируем DTO для клиента и преобразуем Decimal-координаты в обычные числа.
    const responsePlaces = places.map((place) => ({
      id: place.id,
      title: place.title,
      summary: place.summary,
      area: place.area,
      address: place.address,
      image: place.imageUrl,
      imageAlt: place.imageAlt,
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
      isFavorite: favoriteIds.has(place.id),
    }));

    // Возвращаем каталог в JSON.
    return NextResponse.json({ places: responsePlaces });
  } catch (error) {
    // Подробности остаются в серверном логе; клиент получает безопасное сообщение.
    console.error("Ошибка при загрузке каталога проектов:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить каталог проектов." },
      { status: 500 },
    );
  }
}