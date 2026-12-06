// Создаёт единый серверный экземпляр PrismaClient для работы с базой данных

import { PrismaClient } from "@prisma/client";

// Добавляет свойство prisma к globalThis
// Оно может содержать уже созданный PrismaClient или быть undefined, если клиент ещё не создавался
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Если клиент уже есть в globalThis — используем его, иначе создаём новый экземпляр PrismaClient
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// В режиме разработки сохраняем клиент в globalThis, чтобы повторно использовать его после горячей перезагрузки и не создавать лишние экземпляры
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}