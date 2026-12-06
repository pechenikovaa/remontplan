import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  try {
    const interiors = await prisma.interior.findMany({
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json(interiors);
  } catch (error) {
    console.error("Ошибка при получении интерьеров:", error);

    return NextResponse.json(
      { error: "Не удалось получить интерьеры" },
      { status: 500 },
    );
  }
}