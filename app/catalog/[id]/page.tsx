import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { places } from "../../data/places";

// Тип параметров динамической страницы
type CatalogItemPageProps = {
  params: Promise<{
    id: string;
  }>;
};

// Страница отдельного проекта ремонта
export default async function CatalogItemPage({
  params,
}: CatalogItemPageProps) {
  // Получаем ID объекта из URL
  const { id } = await params;

  // Ищем проект с соответствующим ID в массиве данных
  const place = places.find((item) => item.id === id);

  // Если проект не найден, отображаем страницу 404
  if (!place) {
    notFound();
  }

  return (
    <main>
      {/* Ссылка для возврата в каталог */}
      <Link href="/catalog">Назад к проектам</Link>

      {/* Название проекта */}
      <h1>{place.title}</h1>

      {/* Изображение проекта ремонта */}
      <div className="detail-image-wrap">
        <Image
          src={place.image}
          alt={place.imageAlt}
          fill
          // Указываем размеры изображения для разных экранов
          sizes="(max-width: 940px) calc(100vw - 40px), 900px"
          className="detail-image"
        />
      </div>

      {/* Основная информация о проекте */}
      <p>{place.summary}</p>
      <p>Площадь: {place.area} м²</p>
      <p>Адрес: {place.address}</p>
    </main>
  );
}