// Тесты серверного маршрута избранного:
// проверяют авторизацию, валидацию запросов и основные успешные сценарии.

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Подменяем проверку JWT-токена, чтобы тестам не требовался настоящий токен.
vi.mock("jose", () => ({
  jwtVerify: vi.fn(),
}));

// Подменяем Prisma, чтобы тесты не подключались к реальной базе данных.
vi.mock("../../lib/prisma", () => ({
  prisma: {
    favoriteInterior: {
      findMany: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
    interior: {
      findUnique: vi.fn(),
    },
  },
}));

import { GET, POST, DELETE } from "./route";
import { prisma } from "../../lib/prisma";

describe("/api/favorites", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // Подготавливаем авторизованного пользователя для тестов.
  const authorizeUser = () => {
    vi.stubEnv("AUTH_SECRET", "test-secret");

    vi.mocked(jwtVerify).mockResolvedValue({
      payload: { sub: "user-1" },
      protectedHeader: {},
    } as never);
  };

  describe("GET", () => {
    it("возвращает 401, если пользователь не вошёл", async () => {
      const request = new NextRequest("http://localhost/api/favorites");

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "Необходимо войти в аккаунт" });
      expect(prisma.favoriteInterior.findMany).not.toHaveBeenCalled();
    });

    it("возвращает избранное авторизованного пользователя", async () => {
      authorizeUser();

      vi.mocked(prisma.favoriteInterior.findMany).mockResolvedValue([
        { interiorId: "interior-1" },
        { interiorId: "interior-2" },
      ] as never);

      const request = new NextRequest("http://localhost/api/favorites", {
        headers: {
          Cookie: "session=test-token",
        },
      });

      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body).toEqual({
        interiorIds: ["interior-1", "interior-2"],
      });
      expect(prisma.favoriteInterior.findMany).toHaveBeenCalled();
    });
  });

  describe("POST", () => {
    it("возвращает 401, если пользователь не вошёл", async () => {
      const request = new NextRequest("http://localhost/api/favorites", {
        method: "POST",
        body: JSON.stringify({ interiorId: "interior-1" }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "Необходимо войти в аккаунт" });
      expect(prisma.favoriteInterior.upsert).not.toHaveBeenCalled();
    });

    it("возвращает 400, если не указан interiorId", async () => {
      authorizeUser();

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "POST",
        body: JSON.stringify({}),
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({ message: "Не указан интерьер" });
      expect(prisma.interior.findUnique).not.toHaveBeenCalled();
      expect(prisma.favoriteInterior.upsert).not.toHaveBeenCalled();
    });

    it("возвращает 400 при некорректном формате запроса", async () => {
      authorizeUser();

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "POST",
        body: "{",
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({ message: "Некорректный формат запроса" });
      expect(prisma.interior.findUnique).not.toHaveBeenCalled();
      expect(prisma.favoriteInterior.upsert).not.toHaveBeenCalled();
    });

    it("возвращает 404, если интерьер не найден", async () => {
      authorizeUser();

      vi.mocked(prisma.interior.findUnique).mockResolvedValue(null);

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "POST",
        body: JSON.stringify({ interiorId: "nonexistent-interior" }),
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body).toEqual({ message: "Интерьер не найден" });
      expect(prisma.favoriteInterior.upsert).not.toHaveBeenCalled();
    });

    it("добавляет интерьер в избранное авторизованного пользователя", async () => {
      authorizeUser();

      vi.mocked(prisma.interior.findUnique).mockResolvedValue({
        id: "interior-1",
      } as never);

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "POST",
        body: JSON.stringify({ interiorId: "interior-1" }),
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(prisma.interior.findUnique).toHaveBeenCalled();
      expect(prisma.favoriteInterior.upsert).toHaveBeenCalled();
    });
  });

  describe("DELETE", () => {
    it("возвращает 401, если пользователь не вошёл", async () => {
      const request = new NextRequest("http://localhost/api/favorites", {
        method: "DELETE",
        body: JSON.stringify({ interiorId: "interior-1" }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await DELETE(request);
      const body = await response.json();

      expect(response.status).toBe(401);
      expect(body).toEqual({ message: "Необходимо войти в аккаунт" });
      expect(prisma.favoriteInterior.deleteMany).not.toHaveBeenCalled();
    });

    it("возвращает 400, если не указан interiorId", async () => {
      authorizeUser();

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "DELETE",
        body: JSON.stringify({}),
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await DELETE(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toEqual({ message: "Не указан интерьер" });
      expect(prisma.favoriteInterior.deleteMany).not.toHaveBeenCalled();
    });

    it("удаляет интерьер из избранного авторизованного пользователя", async () => {
      authorizeUser();

      const request = new NextRequest("http://localhost/api/favorites", {
        method: "DELETE",
        body: JSON.stringify({ interiorId: "interior-1" }),
        headers: {
          "Content-Type": "application/json",
          Cookie: "session=test-token",
        },
      });

      const response = await DELETE(request);

      expect(response.status).toBe(200);
      expect(prisma.favoriteInterior.deleteMany).toHaveBeenCalled();
    });
  });
});