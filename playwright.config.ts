// Файл настраивает запуск E2E-тестов на production-сборке приложения.
import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

// Задаёт параметры браузерных тестов и локального сервера.
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm run start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});