import "dotenv/config";
import { prisma } from "../app/lib/prisma";

// Тип данных, которые возвращает запрос о текущем подключении.
type ConnectionInfo = {
  database: string;
  role: string;
  port: number;
};

async function main() {
  // Получаем имя базы данных, текущую роль и порт сервера PostgreSQL.
  const rows = await prisma.$queryRaw<ConnectionInfo[]>`
    SELECT
      current_database() AS database,
      current_user AS role,
      inet_server_port() AS port
  `;

  // Выводим сведения о подключении в консоль.
  console.log("Prisma connected:", rows[0]);
}

// Если подключение или запрос завершились ошибкой, выводим её
// и устанавливаем код завершения процесса, указывающий на ошибку.
main()
  .catch((error) => {
    console.error("Prisma connection failed:", error);
    process.exitCode = 1;
  })
  // После выполнения скрипта закрываем соединение с базой данных.
  .finally(async () => {
    await prisma.$disconnect();
  });