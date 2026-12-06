// Файл проверяет API каталога для гостя и пользователя, а также обработку ошибок.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/server-auth";
import { GET } from "./route";

// Подменяет Prisma, чтобы тесты не зависели от состояния PostgreSQL.
vi.mock("@/app/lib/prisma", () => ({
  prisma: {
    place: {
      findMany: vi.fn(),
    },
    favoritePlace: {
      findMany: vi.fn(),
    },
  },
}));

// Подменяет проверку сессии, чтобы тестировать гостя и вошедшего пользователя.
vi.mock("@/app/lib/server-auth", () => ({
  getCurrentUserId: vi.fn(),
}));

// Подготавливает пример проекта с Decimal-координатами.
const samplePlaces = [
  {
    id: "studio",
    title: "Ремонт студии",
    summary: "Пример проекта",
    area: 28,
    address: "Санкт-Петербург",
    imageUrl: "/images/places/studio.jpg",
    imageAlt: "Интерьер студии",
    latitude: new Prisma.Decimal("59.866700"),
    longitude: new Prisma.Decimal("30.318500"),
  },
];

describe("GET /api/places", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getCurrentUserId).mockResolvedValue(null);
    vi.mocked(prisma.place.findMany).mockResolvedValue(samplePlaces as never);
    vi.mocked(prisma.favoritePlace.findMany).mockResolvedValue([] as never);
  });

  it("возвращает проекты гостю с числовыми координатами и isFavorite: false", async () => {
    const request = new NextRequest("http://localhost/api/places");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.places).toHaveLength(1);
    expect(typeof body.places[0].latitude).toBe("number");
    expect(typeof body.places[0].longitude).toBe("number");
    expect(body.places[0].isFavorite).toBe(false);
    expect(prisma.favoritePlace.findMany).not.toHaveBeenCalled();
  });

  it("отмечает проект избранным для текущего пользователя", async () => {
    vi.mocked(getCurrentUserId).mockResolvedValue("user-1");
    vi.mocked(prisma.favoritePlace.findMany).mockResolvedValue(
      [{ placeId: "studio" }] as never,
    );

    const request = new NextRequest("http://localhost/api/places");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.places[0].isFavorite).toBe(true);
    expect(prisma.favoritePlace.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      select: { placeId: true },
    });
  });

  it("возвращает безопасную ошибку 500 при сбое базы данных", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(prisma.place.findMany).mockRejectedValue(
      new Error("Секретные детали подключения"),
    );

    const request = new NextRequest("http://localhost/api/places");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toBe("Не удалось загрузить каталог проектов.");
    expect(JSON.stringify(body)).not.toContain("Секретные детали подключения");
  });
});