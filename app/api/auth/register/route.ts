// Файл проверяет данные регистрации и создаёт пользователя в PostgreSQL.
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { validateRegistration } from "@/app/lib/validation";

// Проверяет, возникла ли ошибка уникальности email в Prisma.
function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

// Обрабатывает запрос на регистрацию нового пользователя.
export async function POST(request: Request) {
  let body: Record<string, unknown>;

  // Возвращает 400, если тело запроса не является корректным JSON-объектом.
  try {
    const parsedBody: unknown = await request.json();

    if (
      typeof parsedBody !== "object" ||
      parsedBody === null ||
      Array.isArray(parsedBody)
    ) {
      return NextResponse.json(
        { error: "Некорректный формат запроса." },
        { status: 400 },
      );
    }

    body = parsedBody as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Некорректный формат запроса." },
      { status: 400 },
    );
  }

  // Проверяет имя, email и пароль; email приводится к нижнему регистру.
  const validation = validateRegistration({
    name: body.name,
    email: body.email,
    password: body.password,
  });

  if (!validation.data) {
    return NextResponse.json(
      { error: validation.errors[0] ?? "Проверьте данные регистрации." },
      { status: 400 },
    );
  }

  const { name, email, password } = validation.data;

  try {
    // Проверяет email заранее, чтобы вернуть понятный статус 409.
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже зарегистрирован." },
        { status: 409 },
      );
    }

    // Сохраняет только хеш пароля, не исходный пароль.
    const passwordHash = await hash(password, 10);

    // Создаёт пользователя и возвращает только безопасные поля.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    // Обрабатывает возможную гонку двух регистраций с одинаковым email.
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Пользователь с таким email уже зарегистрирован." },
        { status: 409 },
      );
    }

    // Подробности остаются на сервере; клиент получает безопасный ответ.
    console.error("Ошибка регистрации пользователя:", error);

    return NextResponse.json(
      { error: "Не удалось выполнить регистрацию." },
      { status: 500 },
    );
  }
}