"use client";

// Файл загружает проекты каталога из API и управляет картой и избранным.
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../providers/AuthProvider";
import type { Place } from "../../data/places";
import PlaceModal from "./PlaceModal";
import YandexMap from "./YandexMap";

// Описывает поля проекта, которые API возвращает клиенту.
type PlaceDTO = Place & {
  isFavorite: boolean;
};

// Отображает каталог, карту и модальное окно проекта.
export default function CatalogClient() {
  const { status, refresh } = useAuth();

  // Хранит данные каталога и состояние сетевого запроса.
  const [places, setPlaces] = useState<PlaceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [pendingFavoriteId, setPendingFavoriteId] = useState<string | null>(
    null,
  );

  // Хранит выбранный проект и элемент, на который вернётся фокус.
  const [selected, setSelected] = useState<PlaceDTO | null>(null);
  const [returnFocusTo, setReturnFocusTo] = useState<HTMLElement | null>(null);

  // Загружает проекты после завершения проверки сессии.
  useEffect(() => {
    if (status === "loading") {
      return;
    }

    const controller = new AbortController();

    async function loadPlaces() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/places", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });

        const data = (await response.json().catch(() => null)) as
          | { places?: PlaceDTO[]; error?: string }
          | null;

        if (!response.ok) {
          throw new Error(data?.error ?? "Не удалось загрузить каталог.");
        }

        if (!data || !Array.isArray(data.places)) {
          throw new Error("Сервер вернул некорректный список проектов.");
        }

        setPlaces(data.places);
      } catch (value) {
        // Не показываем ошибку, если запрос был отменён при смене страницы.
        if (value instanceof DOMException && value.name === "AbortError") {
          return;
        }

        setError(
          value instanceof Error
            ? value.message
            : "Не удалось загрузить каталог.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPlaces();

    // Отменяет запрос, если компонент размонтировался или сессия изменилась.
    return () => controller.abort();
  }, [status, reloadKey]);

  // Открывает модальное окно проекта из карточки каталога.
  const openFromCard = useCallback(
    (place: PlaceDTO, element: HTMLElement) => {
      setReturnFocusTo(element);
      setSelected(place);
    },
    [],
  );

  // Открывает модальное окно проекта при выборе метки на карте.
  const openFromMap = useCallback(
    (place: Place) => {
      const matchingPlace = places.find((item) => item.id === place.id);

      if (matchingPlace) {
        setReturnFocusTo(null);
        setSelected(matchingPlace);
      }
    },
    [places],
  );

  // Закрывает модальное окно.
  const closeModal = useCallback(() => {
    setSelected(null);
  }, []);

  // Повторяет загрузку каталога после ошибки.
  const retryLoading = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  // Изменяет избранное только после подтверждения API.
  const toggleFavorite = useCallback(
    async (placeId: string) => {
      const place = places.find((item) => item.id === placeId);

      if (!place || pendingFavoriteId === placeId) {
        return;
      }

      if (status !== "authenticated") {
        setError("Войдите в аккаунт, чтобы изменить избранное.");
        return;
      }

      setPendingFavoriteId(placeId);
      setError("");

      try {
        const response = await fetch(
          `/api/favorites/${encodeURIComponent(placeId)}`,
          {
            method: place.isFavorite ? "DELETE" : "POST",
            credentials: "same-origin",
          },
        );

        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;

        if (response.status === 401) {
          await refresh();
          throw new Error("Сессия завершилась. Войдите в аккаунт снова.");
        }

        if (!response.ok) {
          throw new Error(data?.error ?? "Не удалось изменить избранное.");
        }

        // Обновляет только проект, изменение которого подтвердил сервер.
        setPlaces((currentPlaces) =>
          currentPlaces.map((item) =>
            item.id === placeId
              ? { ...item, isFavorite: !place.isFavorite }
              : item,
          ),
        );
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Не удалось изменить избранное.",
        );
      } finally {
        setPendingFavoriteId(null);
      }
    },
    [places, pendingFavoriteId, status, refresh],
  );

  // Пока загружается каталог, показываем отдельное состояние.
  if (loading) {
    return <p role="status">Загрузка каталога проектов…</p>;
  }

  // При ошибке загрузки предлагаем повторить запрос.
  if (error && places.length === 0) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={retryLoading}>
          Повторить
        </button>
      </div>
    );
  }

  // Показываем отдельное сообщение, если каталог пока пуст.
  if (places.length === 0) {
    return <p>Проекты пока не добавлены.</p>;
  }

  // Использует актуальную запись из списка, чтобы состояние избранного в окне обновлялось.
  const selectedPlace = selected
    ? places.find((place) => place.id === selected.id) ?? selected
    : null;

  return (
    <>
      {/* Показывает ошибку изменения избранного, сохраняя загруженный каталог. */}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {/* Отображает карточки проектов, полученных из базы данных. */}
      <div className="card-grid">
        {places.map((place) => (
          <article className="card" key={place.id}>
            <div className="catalog-card-image-wrap">
              <Image
                src={place.image}
                alt={place.imageAlt}
                fill
                sizes="(max-width: 700px) calc(100vw - 92px), (max-width: 799px) calc((100vw - 164px) / 2), (max-width: 1059px) calc((100vw - 236px) / 3), 203px"
                className="catalog-card-image"
              />
            </div>

            <h2 className="catalog-card-title">{place.title}</h2>
            <p>{place.summary}</p>
            <p>Площадь: {place.area} м²</p>
            <p>Адрес: {place.address}</p>

            {/* Открывает модальное окно выбранного проекта. */}
            <button
              className="main-link catalog-preview-button"
              type="button"
              onClick={(event) =>
                openFromCard(place, event.currentTarget)
              }
            >
              Быстрый просмотр
            </button>

            {/* Открывает отдельную страницу проекта. */}
            <Link
              className="main-link catalog-details-link"
              href={`/catalog/${place.id}`}
            >
              Подробнее о проекте →
            </Link>
          </article>
        ))}
      </div>

      {/* Передаёт загруженные проекты карте. */}
      <YandexMap places={places} onSelect={openFromMap} />

      {/* Передаёт модальному окну актуальные данные проекта и избранного. */}
      {selectedPlace && (
        <PlaceModal
          place={selectedPlace}
          isFavorite={selectedPlace.isFavorite}
          onToggleFavorite={() => void toggleFavorite(selectedPlace.id)}
          onClose={closeModal}
          returnFocusTo={returnFocusTo}
        />
      )}
    </>
  );
}