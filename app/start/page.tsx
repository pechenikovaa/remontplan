// Формирует главную страницу RemontPlan из смысловых разделов и карточек.
import Link from "next/link";
import FeatureCard from "../ui/FeatureCard";

// Объявляем основной компонент этого файла.
export default function HomePage() {
  // Возвращаем JSX-разметку, которую React выведет на странице.
  return (
    <main>
      <header>
        <p className="eyebrow">План ремонта</p>
        <h1>RemontPlan</h1>
        <p>
          RemontPlan помогает организовать ремонт квартиры или отдельного
          помещения и контролировать основные этапы, задачи, материалы и расходы.
        </p>
      </header>

      <section aria-labelledby="audience-title">
        <h2 id="audience-title">Целевая аудитория</h2>
        <p>
          Люди, которые самостоятельно планируют и организуют ремонт квартиры
          или отдельного помещения.
        </p>
      </section>

      <section aria-labelledby="features-title">
        <h2 id="features-title">Основные функции</h2>
        <div className="feature-list">
          <FeatureCard
            title="Планирование этапов и задач"
            description="Планирование последовательности работ и отдельных задач ремонта."
          />
          <FeatureCard
            title="Список материалов"
            description="Ведение списка необходимых материалов для ремонта."
          />
          <FeatureCard
            title="Учёт расходов"
            description="Фиксация и контроль расходов, связанных с ремонтом."
          />
        </div>
      </section>

      <Link className="main-link" href="/about">
        Подробнее о проекте
      </Link>
    </main>
  );
}