// Файл настраивает Vitest и разрешение алиаса приложения.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const projectRoot = dirname(fileURLToPath(import.meta.url));

// Запускает тесты приложения в Node.js и настраивает алиас @.
export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(projectRoot),
    },
  },
  test: {
    environment: "node",
    include: ["app/**/*.test.ts", "tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});