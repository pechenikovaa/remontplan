// Файл возвращает безопасные данные текущего пользователя или null для гостя.
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/app/lib/prisma";

// Возвращает пустую сессию для отсутствующего или недействительного токена.
function guestResponse() {
  return NextResponse.json({ user: null });
}

// Возвращает текущего пользователя по проверенной сессионной cookie.
export async function GET(request: NextRequest) {
  // Получает секрет для проверки подписи сессионного токена.
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Секрет авторизации не настроен." },
      { status: 500 },
    );
  }

  // Гостевой запрос успешно возвращает user: null.
  const token = request.cookies.get("session")?.value;

  if (!token) {
    return guestResponse();
  }

  // Проверяет подпись токена и получает ID пользователя из его subject.
  let userId: string;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    if (typeof payload.sub !== "string") {
      return guestResponse();
    }

    userId = payload.sub;
  } catch {
    // Просроченная или повреждённая cookie означает, что пользователь — гость.
    return guestResponse();
  }

  try {
    // Запрашивает только безопасные поля пользователя.
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    // Удалённый аккаунт тоже считается гостем.
    return NextResponse.json({ user });
  } catch (error) {
    // Не отправляет подробности ошибки базы данных клиенту.
    console.error("Ошибка при проверке сессии пользователя:", error);

    return NextResponse.json(
      { error: "Не удалось проверить авторизацию." },
      { status: 500 },
    );
  }
}