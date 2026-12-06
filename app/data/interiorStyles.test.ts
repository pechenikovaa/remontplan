// Файл содержит тесты корректности данных интерьерных стилей.
import { describe, expect, it } from "vitest";
import { interiorStyles } from "./interiorStyles";

describe("interiorStyles", () => {
  // Проверяем, что список не пустой, поля заполнены, а идентификаторы уникальны.
  it("содержит стили с заполненными полями и уникальными идентификаторами", () => {
    expect(interiorStyles.length).toBeGreaterThan(0);

    // Собираем идентификаторы всех стилей.
    const ids = interiorStyles.map((style) => style.id);

    // Сравниваем количество идентификаторов с количеством уникальных.
    expect(new Set(ids).size).toBe(ids.length);

    // Проверяем обязательные текстовые поля каждого стиля.
    for (const style of interiorStyles) {
      expect(style.title.trim()).not.toBe("");
      expect(style.description.trim()).not.toBe("");
      expect(style.image.trim()).not.toBe("");
      expect(style.imageAlt.trim()).not.toBe("");
    }
  });
});