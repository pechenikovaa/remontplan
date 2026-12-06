// Файл проверяет нормализацию email и валидацию регистрации.
import { describe, expect, test } from "vitest";
import { normalizeEmail, validateRegistration } from "./validation";

describe("normalizeEmail", () => {
  test("удаляет пробелы по краям и приводит email к нижнему регистру", () => {
    expect(normalizeEmail("  Anna@Example.TEST  ")).toBe(
      "anna@example.test",
    );
  });
});

describe("validateRegistration", () => {
  test("возвращает нормализованные данные для корректной регистрации", () => {
    const result = validateRegistration({
      name: " Анна ",
      email: " Anna@Example.TEST ",
      password: "StudyPass_2026!",
    });

    expect(result.errors).toEqual([]);
    expect(result.data).toEqual({
      name: "Анна",
      email: "anna@example.test",
      password: "StudyPass_2026!",
    });
  });

  test("отклоняет слишком короткое имя", () => {
    const result = validateRegistration({
      name: "А",
      email: "anna@example.test",
      password: "StudyPass_2026!",
    });

    expect(result.data).toBeNull();
    expect(result.errors).toContain(
      "Имя должно содержать не менее 2 символов.",
    );
  });

  test("отклоняет некорректный email", () => {
    const result = validateRegistration({
      name: "Анна",
      email: "не email",
      password: "StudyPass_2026!",
    });

    expect(result.data).toBeNull();
    expect(result.errors).toContain("Укажите корректный email.");
  });

  test("отклоняет слишком короткий пароль", () => {
    const result = validateRegistration({
      name: "Анна",
      email: "anna@example.test",
      password: "short",
    });

    expect(result.data).toBeNull();
    expect(result.errors).toContain(
      "Пароль должен содержать не менее 8 символов.",
    );
  });
});