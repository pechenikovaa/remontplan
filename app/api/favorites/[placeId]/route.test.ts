// Файл проверяет добавление и удаление проекта из избранного.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUserId } from "@/app/lib/server-auth";
import { DELETE, POST } from "./route";

// Подменяет Prisma, чтобы тесты не обращались к PostgreSQL.
vi.mock("@/app/lib/prisma", () => ({
  prisma: {
    place: {
      findUnique: vi.fn(),
    },
    favoritePlace: {
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

// Подменяет проверку сессии для сценариев гостя и пользователя.
vi.mock("@/app/lib/server-auth", () => ({
  getCurrentUserId: vi.fn(),
}));

// Создаёт запрос к динамическому маршруту избранного.
function createRequest(method: "POST" | "DELETE") {
  return new NextRequest("http://localhost/api/favorites/studio", {
    method,
  });
}

// Создаёт параметры динамического маршрута.
function createContext(placeId = "studio") {
  return {
    params: Promise.resolve({ placeId }),
  };
}

describe("/api/favorites/[placeId]", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(getCurrentUserId).mockResolvedValue("user-1");
    vi.mocked(prisma.place.findUnique).mockResolvedValue({
      id: "studio",
    } as never);
    vi.mocked(prisma.favoritePlace.upsert).mockResolvedValue({} as never);
    vi.mocked(prisma.favoritePlace.deleteMany).mockResolvedValue({
      count: 1,
    } as never);
  });

  it("возвращает 401 гостю при добавлении проекта", async () => {
    vi.mocked(getCurrentUserId).mockResolvedValue(null);

    const response = await POST(createRequest("POST"), createContext());

    expect(response.status).toBe(401);
    expect(prisma.place.findUnique).not.toHaveBeenCalled();
  });

  it("возвращает 404 для неизвестного проекта при добавлении", async () => {
    vi.mocked(prisma.place.findUnique).mockResolvedValue(null);

    const response = await POST(createRequest("POST"), createContext());

    expect(response.status).toBe(404);
    expect(prisma.favoritePlace.upsert).not.toHaveBeenCalled();
  });

  it("добавляет существующий проект в избранное", async () => {
    const response = await POST(createRequest("POST"), createContext());
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toEqual({ favorite: { placeId: "studio" } });
    expect(prisma.favoritePlace.upsert).toHaveBeenCalledWith({
      where: {
        userId_placeId: {
          userId: "user-1",
          placeId: "studio",
        },
      },
      update: {},
      create: {
        userId: "user-1",
        placeId: "studio",
      },
    });
  });

  it("возвращает 401 гостю при удалении проекта", async () => {
    vi.mocked(getCurrentUserId).mockResolvedValue(null);

    const response = await DELETE(createRequest("DELETE"), createContext());

    expect(response.status).toBe(401);
    expect(prisma.place.findUnique).not.toHaveBeenCalled();
  });

  it("возвращает 404 для неизвестного проекта при удалении", async () => {
    vi.mocked(prisma.place.findUnique).mockResolvedValue(null);

    const response = await DELETE(createRequest("DELETE"), createContext());

    expect(response.status).toBe(404);
    expect(prisma.favoritePlace.deleteMany).not.toHaveBeenCalled();
  });

  it("удаляет проект из избранного текущего пользователя", async () => {
    const response = await DELETE(createRequest("DELETE"), createContext());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ deleted: 1 });
    expect(prisma.favoritePlace.deleteMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        placeId: "studio",
      },
    });
  });

  it("возвращает безопасную ошибку 500 при сбое базы данных", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(prisma.place.findUnique).mockRejectedValue(
      new Error("Секретные детали подключения"),
    );

    const response = await POST(createRequest("POST"), createContext());
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(JSON.stringify(body)).not.toContain(
      "Секретные детали подключения",
    );
  });
});