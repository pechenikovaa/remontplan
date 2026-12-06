// Файл проверяет регистрацию, сессию и сохранение избранного в браузере и БД.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { expect, test } from "@playwright/test";

// Используется для проверки и очистки тестовых данных.
const prisma = new PrismaClient();
let testEmail = "";

// Удаляет созданного тестом пользователя; связанные избранные записи удалит Cascade.
test.afterAll(async () => {
  try {
    if (testEmail) {
      await prisma.user.deleteMany({
        where: { email: testEmail },
      });
    }
  } finally {
    await prisma.$disconnect();
  }
});

// Проверяет регистрацию, добавление проекта, перезагрузку и выход.
test("регистрация и сохранение проекта в избранном", async ({ page }) => {
  testEmail = `e2e-${Date.now()}@example.test`;

  await page.goto("/auth/register");
  await page.getByLabel("Имя").fill("E2E Пользователь");
  await page.getByLabel("Email").fill(testEmail);
  // Находит именно поле пароля, не поле его подтверждения.
  await page.getByLabel("Пароль", { exact: true }).fill("TestPass_2026!");
  await page.getByLabel("Повторите пароль").fill("TestPass_2026!");
  await page.getByRole("button", { name: "Зарегистрироваться" }).click();

  // После регистрации провайдер выполняет вход и открывает галерею.
  await expect(page).toHaveURL(/\/gallery$/);

  // Открывает каталог и модальное окно первого проекта.
  await page.goto("/catalog");
  await page.getByRole("button", { name: "Быстрый просмотр" }).first().click();
  await page.getByRole("button", { name: "Добавить в избранное" }).click();

  // Проверяет, что после ответа сервера кнопка отражает новое состояние.
  await expect(
    page.getByRole("button", { name: "Удалить из избранного" }),
  ).toBeVisible();

  // Подтверждает наличие связи избранного в PostgreSQL.
  const user = await prisma.user.findUnique({
    where: { email: testEmail },
    select: { id: true },
  });

  expect(user).not.toBeNull();

  const favorite = await prisma.favoritePlace.findUnique({
    where: {
      userId_placeId: {
        userId: user!.id,
        placeId: "studio",
      },
    },
  });

  expect(favorite).not.toBeNull();

  // Проверяет, что избранное восстанавливается после перезагрузки страницы.
  await page.reload();
  await page.getByRole("button", { name: "Быстрый просмотр" }).first().click();

  await expect(
    page.getByRole("button", { name: "Удалить из избранного" }),
  ).toBeVisible();

  // Закрывает модальное окно, чтобы оно не перекрывало кнопку меню.
  await page.getByRole("button", { name: "Закрыть окно" }).click();

  // Выполняет выход через меню сайта.
  await page.getByRole("button", { name: "Открыть меню" }).click();
  await page.getByRole("button", { name: "Выйти" }).click();

  await expect(page).toHaveURL(/\/auth\/login$/);
});