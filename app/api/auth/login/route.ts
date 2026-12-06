// NextResponse позволяет вернуть клиенту HTTP-ответ.
import { NextResponse } from "next/server";

// compare проверяет введённый пароль по сохранённому хешу.
import { compare } from "bcryptjs";

// SignJWT создаёт подписанный токен сессии.
import { SignJWT } from "jose";

// Импортируем общий экземпляр Prisma для работы с базой.
import { prisma } from "@/app/lib/prisma";

// Обрабатываем POST-запрос на вход.
export async function POST(request: Request) {
  try {
    // Получаем данные из тела запроса.
    const body = await request.json();

    // Проверяем тип email, убираем пробелы и приводим к нижнему регистру.
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    // Получаем пароль, если он передан строкой.
    const password = typeof body.password === "string" ? body.password : "";

    // Проверяем, что email и пароль указаны.
    if (!email || !password) {
      return NextResponse.json(
        { error: "Введите email и пароль." },
        { status: 400 },
      );
    }

    // Ищем пользователя по email.
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Если пользователь не найден, возвращаем ошибку входа.
    if (!user) {
      return NextResponse.json(
        { error: "Неверный email или пароль." },
        { status: 401 },
      );
    }

    // Сравниваем введённый пароль с хешем, сохранённым в базе.
    const passwordIsValid = await compare(password, user.passwordHash);

    // Если пароли не совпадают, вход не выполняется.
    if (!passwordIsValid) {
      return NextResponse.json(
        { error: "Неверный email или пароль." },
        { status: 401 },
      );
    }

    // Получаем секрет из .env для подписи токена.
    const secret = process.env.AUTH_SECRET;

    // Если секрет не настроен, возвращаем серверную ошибку.
    if (!secret) {
      return NextResponse.json(
        { error: "Секрет авторизации не настроен на сервере." },
        { status: 500 },
      );
    }

    // Преобразуем секрет в формат, который использует jose.
    const secretKey = new TextEncoder().encode(secret);

    // Создаём подписанный токен сессии.
    const token = await new SignJWT({
      email: user.email,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(secretKey);

    // Создаём ответ об успешном входе.
    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });

    // Сохраняем токен в защищённой cookie — небольшом файле браузера.
    response.cookies.set("session", token, {
      httpOnly: true, // JavaScript в браузере не сможет прочитать cookie.
      secure: process.env.NODE_ENV === "production", // Только HTTPS в production.
      sameSite: "lax", // Ограничивает отправку cookie при переходах с других сайтов.
      path: "/", // Cookie доступна на всём сайте.
      maxAge: 60 * 60 * 24 * 7, // Срок действия — 7 дней.
    });

    // Возвращаем ответ с установленной cookie.
    return response;
  } catch {
    // Возвращаем общую ошибку, если обработать запрос не удалось.
    return NextResponse.json(
      { error: "Не удалось выполнить вход." },
      { status: 500 },
    );
  }
}