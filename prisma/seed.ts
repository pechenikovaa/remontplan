import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { interiorStyles } from "../app/data/interiorStyles";
import { places } from "../app/data/places";

const prisma = new PrismaClient();

async function main() {
  for (const style of interiorStyles) {
    await prisma.interior.upsert({
      where: { id: style.id },
      update: {
        title: style.title,
        description: style.description,
        imageUrl: style.image,
      },
      create: {
        id: style.id,
        title: style.title,
        description: style.description,
        imageUrl: style.image,
      },
    });
  }

  for (const place of places) {
    await prisma.place.upsert({
      where: { id: place.id },
      update: {
        title: place.title,
        summary: place.summary,
        area: place.area,
        address: place.address,
        imageUrl: place.image,
        imageAlt: place.imageAlt,
        latitude: place.latitude,
        longitude: place.longitude,
      },
      create: {
        id: place.id,
        title: place.title,
        summary: place.summary,
        area: place.area,
        address: place.address,
        imageUrl: place.image,
        imageAlt: place.imageAlt,
        latitude: place.latitude,
        longitude: place.longitude,
      },
    });
  }

  console.log(`Добавлено или обновлено стилей интерьера: ${interiorStyles.length}`);
  console.log(`Добавлено или обновлено проектов каталога: ${places.length}`);
}

main()
  .catch((error) => {
    console.error("Ошибка заполнения базы данных:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });