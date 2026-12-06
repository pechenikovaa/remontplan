//Файл данных, в котором хранится массив интерьерных стилей
//Тип объектов, который задаёт структуру данных
export type InteriorStyle = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

export const interiorStyles: InteriorStyle[] = [
  {
    id: "minimalism",
    title: "Минимализм",
    description:
      "Лаконичный интерьер, свободное пространство, минимум декора и функциональная мебель. Основной акцент — на простоте и гармонии.",
    image: "/images/interiors/minimalism.jpg",
    imageAlt: "Интерьер в стиле минимализм",
  },
  {
    id: "japanese",
    title: "Джапанди",
    description:
      "Сочетание японской эстетики и скандинавского уюта. Натуральные материалы, спокойные оттенки и простые формы.",
    image: "/images/interiors/japanese.jpg",
    imageAlt: "Интерьер в стиле джапанди",
  },
  {
    id: "neoclassical",
    title: "Неоклассика",
    description:
      "Элегантное сочетание классических элементов и современных решений. Симметрия, молдинги, благородные оттенки и изящная мебель.",
    image: "/images/interiors/neoclassical.jpg",
    imageAlt: "Интерьер в стиле неоклассика",
  },
  {
    id: "art_deco",
    title: "Ар-деко",
    description:
      "Выразительный интерьер с геометрическими узорами, контрастами, декоративными элементами и благородными материалами.",
    image: "/images/interiors/art_deco.jpg",
    imageAlt: "Интерьер в стиле ар-деко",
  },
  {
    id: "english_classic",
    title: "Английская классика",
    description:
      "Уютный интерьер с традиционной мебелью, деревянными элементами, текстилем и сдержанной цветовой палитрой.",
    image: "/images/interiors/english_classic.jpg",
    imageAlt: "Интерьер в английском классическом стиле",
  },
  {
    id: "boho",
    title: "Бохо",
    description:
      "Свободный и творческий стиль с натуральными фактурами, текстилем, растениями и разнообразными декоративными деталями.",
    image: "/images/interiors/boho.jpg",
    imageAlt: "Интерьер в стиле бохо",
  },
  {
    id: "tropical",
    title: "Тропический стиль",
    description:
      "Интерьер с природными мотивами, насыщенной зеленью, растительными принтами и натуральными материалами.",
    image: "/images/interiors/tropical.jpg",
    imageAlt: "Интерьер в тропическом стиле",
  },
  {
    id: "scandinavian",
    title: "Скандинавский стиль",
    description:
      "Светлые оттенки, натуральные материалы, простая мебель и функциональность. Уютный и визуально просторный интерьер.",
    image: "/images/interiors/scandinavian.jpg",
    imageAlt: "Интерьер в скандинавском стиле",
  },
  {
    id: "modern",
    title: "Современный стиль",
    description:
      "Лаконичные формы, спокойная цветовая палитра, сочетание фактур и практичные решения для повседневной жизни.",
    image: "/images/interiors/modern.jpg",
    imageAlt: "Интерьер в современном стиле",
  },
  {
    id: "loft",
    title: "Лофт",
    description:
      "Сочетание фактур бетона, кирпича и металла, открытые пространства и выразительные акценты.",
    image: "/images/interiors/loft.jpg",
    imageAlt: "Интерьер в стиле лофт",
  },
];