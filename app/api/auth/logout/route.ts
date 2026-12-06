// NextResponse позволяет вернуть клиенту HTTP-ответ.
import { NextResponse } from "next/server";

// Обрабатываем POST-запрос на выход из системы.
export async function POST() {
  // Создаём ответ об успешном выходе.
  const response = NextResponse.json({ success: true });

  // Удаляем cookie сессии, устанавливая для неё срок действия 0.
  response.cookies.set("session", "", {
    httpOnly: true, // Cookie недоступна для чтения из JavaScript браузера.
    secure: process.env.NODE_ENV === "production", // В production используется только HTTPS.
    sameSite: "lax", // Ограничивает отправку cookie при переходах с других сайтов.
    path: "/", // Действие распространяется на весь сайт.
    maxAge: 0, // Немедленно удаляет cookie.
  });

  // Возвращаем ответ с удалённой cookie.
  return response;
}