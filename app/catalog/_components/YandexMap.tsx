
"use client";

import { useEffect, useRef } from "react";
import type { Place } from "../../data/places";
import styles from "./YandexMap.module.css";

// Описываем типы объектов API Яндекс Карт.
type YandexMapInstance = {
  geoObjects: {
    add: (object: YandexPlacemark) => void;
  };
  container: {
    fitToViewport: () => void;
  };
  destroy: () => void;
};

// Описываем тип метки на карте.
type YandexPlacemark = {
  events: {
    add: (event: string, callback: () => void) => void;
  };
};

// Описываем необходимые методы API Яндекс Карт.
type YandexMapsAPI = {
  ready: (callback: () => void) => void;
  Map: new (
    element: HTMLElement,
    options: {
      center: number[];
      zoom: number;
      controls: string[];
    },
  ) => YandexMapInstance;
  Placemark: new (
    coordinates: number[],
    properties: {
      hintContent: string;
    },
    options?: {
      preset?: string;
      iconColor?: string;
    },
  ) => YandexPlacemark;
};

// Добавляем тип API в объект window.
declare global {
  interface Window {
    ymaps?: YandexMapsAPI;
  }
}

// Храним общий запрос загрузки, чтобы не подключать API повторно.
let mapsPromise: Promise<YandexMapsAPI> | null = null;

// Загружаем API Яндекс Карт или используем уже загруженный.
function loadYandexMaps(apiKey: string): Promise<YandexMapsAPI> {
  if (window.ymaps) {
    return Promise.resolve(window.ymaps);
  }

  // Если загрузка уже началась, используем существующий запрос.
  if (mapsPromise) {
    return mapsPromise;
  }

  mapsPromise = new Promise((resolve, reject) => {
    // Проверяем, существует ли скрипт на странице.
    let script = document.getElementById(
      "yandex-maps-api",
    ) as HTMLScriptElement | null;

    // Создаём скрипт только в том случае, если его ещё нет.
    if (!script) {
      script = document.createElement("script");
      script.id = "yandex-maps-api";
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU`;
      script.async = true;
      document.head.appendChild(script);
    }

    // Продолжаем после загрузки API.
    script.addEventListener(
      "load",
      () => {
        if (window.ymaps) {
          resolve(window.ymaps);
        } else {
          mapsPromise = null;
          reject(new Error("Не удалось получить API Яндекс Карт"));
        }
      },
      { once: true },
    );

    // Обрабатываем ошибку загрузки скрипта.
    script.addEventListener(
      "error",
      () => {
        mapsPromise = null;
        reject(new Error("Ошибка загрузки API Яндекс Карт"));
      },
      { once: true },
    );
  });

  return mapsPromise;
}

// Компонент интерактивной карты.
export default function YandexMap({
  places,
  onSelect,
}: {
  places: Place[];
  onSelect: (place: Place) => void;
}) {
  // Создаём ссылку на контейнер карты.
  const mapElementRef = useRef<HTMLDivElement>(null);

  // Получаем публичный ключ из переменных окружения.
  const apiKey = process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY ?? "";

  useEffect(() => {
    // Без ключа или проектов карту не создаём.
    if (!apiKey || places.length === 0 || !mapElementRef.current) {
      return;
    }

    // Сохраняем ссылку на контейнер карты.
    const mapContainer = mapElementRef.current;

    // Храним состояние создания карты и наблюдателя.
    let isCancelled = false;
    let map: YandexMapInstance | null = null;
    let resizeObserver: ResizeObserver | null = null;

    // Загружаем API и создаём карту с метками проектов.
    async function initializeMap() {
      try {
        const ymaps = await loadYandexMaps(apiKey);

        // Проверяем, что компонент всё ещё существует.
        if (isCancelled) {
          return;
        }

        // Ждём готовности API перед созданием карты.
        ymaps.ready(() => {
          if (isCancelled) {
            return;
          }

          // Создаём карту с центром в Санкт-Петербурге.
          map = new ymaps.Map(mapContainer, {
            center: [59.9343, 30.3351],
            zoom: 11,
            controls: ["zoomControl", "fullscreenControl"],
          });

          // Добавляем метки всех проектов.
          places.forEach((place) => {
            const placemark = new ymaps.Placemark(
              [place.latitude, place.longitude],
              {
                // При наведении показываем название проекта.
                hintContent: place.title,
              },
              {
                preset: "islands#circleDotIcon",
                iconColor: "#426b55",
              },
            );

            // По нажатию на метку передаём проект родительскому компоненту.
            placemark.events.add("click", () => {
              onSelect(place);
            });

            map?.geoObjects.add(placemark);
          });

          // Создаём наблюдатель за изменением размеров контейнера карты.
          resizeObserver = new ResizeObserver(() => {
            // Пересчитываем отображение карты при изменении её размеров.
            map?.container.fitToViewport();
          });

          // Начинаем отслеживать размеры контейнера карты.
          resizeObserver.observe(mapContainer);

          // Выполняем первоначальную подгонку карты под размеры контейнера.
          map.container.fitToViewport();
        });
      } catch (error) {
        console.error("Не удалось загрузить Яндекс Карты:", error);
      }
    }

    void initializeMap();

    // Очищаем ресурсы при размонтировании или повторной инициализации компонента.
    return () => {
      // Отменяем дальнейшую инициализацию.
      isCancelled = true;

      // Отключаем наблюдатель за изменением размеров.
      resizeObserver?.disconnect();
      resizeObserver = null;

      // Уничтожаем экземпляр карты.
      map?.destroy();
      map = null;
    };
  }, [apiKey, places, onSelect]);

  return (
    <section className={styles.mapSection}>
      <h2>Расположение проектов</h2>

      <p>
        Выберите метку на карте, чтобы посмотреть информацию о проекте.
      </p>

      {/* Если ключ API отсутствует, показываем сообщение */}
      {!apiKey ? (
        <p className={styles.mapMessage} role="alert">
          Карта недоступна. Проверьте настройки подключения Яндекс Карт.
        </p>
      ) : (
        /* Контейнер для отображения карты */
        <div
          ref={mapElementRef}
          className={styles.map}
          aria-label="Карта расположения проектов ремонта"
        />
      )}
    </section>
  );
}
