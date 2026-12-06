// Файл содержит тесты серверного маршрута получения интерьерных стилей.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// Подменяем обращение к базе данных тестовой функцией.
vi.mock("@/app/lib/prisma", () => ({
  prisma: {
    interior: {
      findMany: vi.fn(),
    },
  },
}));

import { prisma } from "@/app/lib/prisma";

describe("GET /api/interiors", () => {
  beforeEach(() => {
    // Очищаем историю вызовов перед каждым тестом.
    vi.clearAllMocks();
  });

  it("возвращает список интерьеров при успешном запросе", async () => {
    const interiors = [
      { id: "interior-1", title: "Минимализм" },
      { id: "interior-2", title: "Скандинавский стиль" },
    ];

    vi.mocked(prisma.interior.findMany).mockResolvedValue(interiors as never);

    const response = await GET();
    const body = await response.json();

    // Проверяем статус и содержимое ответа.
    expect(response.status).toBe(200);
    expect(body).toEqual(interiors);

    // Проверяем, что записи запрашиваются в порядке создания.
    expect(prisma.interior.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "asc" },
    });
  });

  it("возвращает ошибку 500, если получить интерьеры не удалось", async () => {
    vi.mocked(prisma.interior.findMany).mockRejectedValue(
      new Error("Ошибка базы данных"),
    );

    const response = await GET();
    const body = await response.json();

    // Проверяем статус и сообщение об ошибке.
    expect(response.status).toBe(500);
    expect(body).toEqual({ error: "Не удалось получить интерьеры" });
  });
});