//Файл данных, в котором хранится массив проектов ремонта
//Тип объектов, который задаёт структуру данных
export type Place = {
  id: string;
  title: string;
  summary: string;
  area: number;
  address: string;
  image: string;
  imageAlt: string;
  latitude: number;
  longitude: number;
};

export const places: Place[] = [
  {
    id: "studio",
    title: "Косметический ремонт студии в новостройке",
    summary:
      "Планирование отделочных работ в студии с черновой отделкой.",
    area: 28,
    address: "Санкт-Петербург, Московский проспект, 150",
    image: "/images/places/studio.jpg",
    imageAlt: "Интерьер квартиры-студии",
    latitude: 59.8667,
    longitude: 30.3185,
  },
  {
    id: "one-room",
    title: "Капитальный ремонт однокомнатной квартиры",
    summary:
      "Комплексный ремонт с выравниванием поверхностей и обновлением отделки.",
    area: 42,
    address: "Санкт-Петербург, Невский проспект, 100",
    image: "/images/places/one-room.jpg",
    imageAlt: "Интерьер однокомнатной квартиры",
    latitude: 59.9311,
    longitude: 30.3609,
  },
  {
    id: "nail-studio",
    title: "Ремонт помещения под студию маникюра",
    summary:
      "Подготовка коммерческого помещения: зонирование, отделка и организация рабочего пространства.",
    area: 35,
    address: "Санкт-Петербург, Большой проспект Петроградской стороны, 45",
    image: "/images/places/nail-studio.jpg",
    imageAlt: "Интерьер студии маникюра",
    latitude: 59.9585,
    longitude: 30.2965,
  },
];
