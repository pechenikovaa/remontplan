"use client";

// Импортируем компонент для оптимизированного отображения изображений Next.js
import Image from "next/image";

// Импортируем React-хуки для запросов и управления состоянием
import { useCallback, useEffect, useState } from "react";

// Импортируем тип данных интерьерного стиля
import type { InteriorStyle } from "../../data/interiorStyles";

// Импортируем CSS-модули со стилями галереи
import styles from "./GalleryClient.module.css";

// Импортируем компонент модального окна с подробной информацией об интерьере
import InteriorModal from "./InteriorModal";

type InteriorApiItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
};

export default function GalleryClient() {
  // Храним интерьеры, полученные с сервера
  const [interiors, setInteriors] = useState<InteriorStyle[]>([]);

  // Храним состояние загрузки галереи
  const [interiorsLoading, setInteriorsLoading] = useState(true);

  // Храним сообщение об ошибке загрузки галереи
  const [interiorsError, setInteriorsError] = useState<string | null>(null);

  // Храним выбранный интерьерный стиль; null означает, что ни одна карточка не выбрана
  const [selected, setSelected] = useState<InteriorStyle | null>(null);

  // Храним идентификаторы избранных стилей, полученные с сервера
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());

  // Храним состояние загрузки избранного
  const [favoritesLoading, setFavoritesLoading] = useState(true);

  // Храним сообщение об ошибке при работе с избранным
  const [favoritesError, setFavoritesError] = useState<string | null>(null);

  // Сохраняем кнопку, с которой было открыто модальное окно
  const [returnFocusTo, setReturnFocusTo] =
    useState<HTMLButtonElement | null>(null);

  // Загружаем интерьеры с сервера при открытии галереи
  useEffect(() => {
    let isMounted = true;

    async function loadInteriors() {
      try {
        const response = await fetch("/api/interiors");

        if (!response.ok) {
          throw new Error("Не удалось загрузить интерьеры");
        }

        const data: InteriorApiItem[] = await response.json();

        if (isMounted) {
          setInteriors(
            data.map((interior) => ({
              id: interior.id,
              title: interior.title,
              description: interior.description,
              image: interior.imageUrl,
              imageAlt: interior.title,
            })),
          );
        }
      } catch {
        if (isMounted) {
          setInteriorsError(
            "Не удалось загрузить галерею. Попробуйте обновить страницу.",
          );
        }
      } finally {
        if (isMounted) {
          setInteriorsLoading(false);
        }
      }
    }

    loadInteriors();

    return () => {
      isMounted = false;
    };
  }, []);

  // Загружаем избранное текущего пользователя с сервера при открытии галереи
  useEffect(() => {
    let isMounted = true;

    async function loadFavorites() {
      try {
        const response = await fetch("/api/favorites");

        // Если пользователь не авторизован, оставляем избранное пустым
        if (response.status === 401) {
          if (isMounted) {
            setFavoriteIds(new Set());
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Не удалось загрузить избранное");
        }

        const data: { interiorIds: string[] } = await response.json();

        if (isMounted) {
          setFavoriteIds(new Set(data.interiorIds));
        }
      } catch {
        if (isMounted) {
          setFavoritesError(
            "Не удалось загрузить избранное. Попробуйте обновить страницу.",
          );
        }
      } finally {
        if (isMounted) {
          setFavoritesLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      isMounted = false;
    };
  }, []);

  // Функция закрытия модального окна
  const closeModal = useCallback(() => {
    setSelected(null);
  }, []);

  // Добавляем стиль в избранное или удаляем его через серверный API
  const toggleFavorite = useCallback(
    async (id: string) => {
      // Не выполняем запрос, пока первоначальная загрузка избранного не завершена
      if (favoritesLoading) return;

      setFavoritesError(null);

      const isFavorite = favoriteIds.has(id);

      try {
        const response = await fetch("/api/favorites", {
          method: isFavorite ? "DELETE" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ interiorId: id }),
        });

        if (response.status === 401) {
          setFavoritesError(
            "Для изменения избранного необходимо войти в аккаунт.",
          );
          return;
        }

        if (!response.ok) {
          throw new Error("Не удалось изменить избранное");
        }

        // Обновляем интерфейс только после успешного ответа сервера
        setFavoriteIds((previous) => {
          const next = new Set(previous);

          if (isFavorite) {
            next.delete(id);
          } else {
            next.add(id);
          }

          return next;
        });
      } catch {
        setFavoritesError(
          "Не удалось изменить избранное. Попробуйте ещё раз.",
        );
      }
    },
    [favoriteIds, favoritesLoading],
  );

  return (
    <>
      {/* Показываем сообщение, если загрузка или изменение избранного завершились ошибкой */}
      {favoritesError && (
        <p role="alert" className={styles.favoritesError}>
          {favoritesError}
        </p>
      )}

      {/* Показываем состояние загрузки галереи */}
      {interiorsLoading && <p>Загрузка галереи...</p>}

      {/* Показываем ошибку загрузки галереи */}
      {interiorsError && (
        <p role="alert">{interiorsError}</p>
      )}

      {/* Показываем сообщение, если галерея успешно загрузилась, но интерьеров нет */}
      {!interiorsLoading &&
        !interiorsError &&
        interiors.length === 0 && <p>В галерее пока нет интерьеров.</p>}

      {/* Сетка карточек интерьерных стилей */}
      {!interiorsLoading && !interiorsError && interiors.length > 0 && (
        <div className={styles.galleryGrid}>
          {interiors.map((style) => (
            <button
              className={`${styles.galleryCard} gallery-card-button`}
              type="button"
              key={style.id}
              onClick={(event) => {
                // Сохраняем кнопку, на которую нужно вернуть фокус после закрытия окна
                setReturnFocusTo(event.currentTarget);

                // Записываем выбранный стиль, что приводит к открытию модального окна
                setSelected(style);
              }}
            >
              <div className={styles.galleryCardImageWrap}>
                <Image
                  src={style.image}
                  alt={style.imageAlt}
                  fill
                  sizes="(max-width: 600px) calc(100vw - 72px), (max-width: 900px) calc((100vw - 132px) / 2), (max-width: 1200px) calc((100vw - 192px) / 3), 217px"
                  className={styles.galleryCardImage}
                />
              </div>

              {/* Название интерьерного стиля */}
              <span className={styles.galleryCardTitle}>{style.title}</span>

              {/* Краткое описание интерьерного стиля */}
              <span className={styles.galleryCardDescription}>
                {style.description}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Если стиль выбран, отображаем модальное окно с подробной информацией */}
      {selected && (
        <InteriorModal
          style={selected}
          // Передаём информацию о том, находится ли выбранный стиль в избранном
          isFavorite={favoriteIds.has(selected.id)}
          // Передаём функцию изменения избранного через сервер
          onToggleFavorite={() => toggleFavorite(selected.id)}
          // Передаём функцию закрытия модального окна
          onClose={closeModal}
          // Передаём кнопку, на которую необходимо вернуть фокус после закрытия окна
          returnFocusTo={returnFocusTo}
        />
      )}
    </>
  );
}