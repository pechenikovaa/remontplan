"use client";

// Файл показывает подробности проекта и позволяет добавить его в избранное.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../providers/AuthProvider";
import type { Place } from "../../data/places";
import styles from "./PlaceModal.module.css";

// Описывает данные, необходимые модальному окну проекта.
type PlaceModalProps = {
  place: Place;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
};

// Отображает выбранный проект в модальном окне.
export default function PlaceModal({
  place,
  isFavorite,
  onToggleFavorite,
  onClose,
  returnFocusTo,
}: PlaceModalProps) {
  // Получает пользователя и статус проверки сессии из общего провайдера.
  const { user, status } = useAuth();

  // Сохраняет ссылку на кнопку закрытия для управления фокусом.
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Управляет фокусом, прокруткой и закрытием модального окна с клавиатуры.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      // Закрывает модальное окно по Escape.
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      // Удерживает клавиатурный фокус внутри модального окна.
      const elements = document.querySelectorAll<HTMLElement>(
        '[role="dialog"] button, [role="dialog"] a[href]',
      );
      const first = elements[0];
      const last = elements[elements.length - 1];

      if (!first || !last) {
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    // Удаляет обработчик, восстанавливает прокрутку и возвращает фокус.
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocusTo?.focus();
    };
  }, [onClose, returnFocusTo]);

  return createPortal(
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        // Закрывает окно при щелчке по затемнённому фону.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-modal-title"
      >
        <div className={styles.closeButtonWrap}>
          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
          >
            ×
          </button>
        </div>

        <div className={styles.imageWrap}>
          <Image
            src={place.image}
            alt={place.imageAlt}
            fill
            sizes="(max-width: 674px) calc(100vw - 24px), 650px"
            className={styles.image}
          />
        </div>

        <div className={styles.content}>
          <h2 id="place-modal-title">{place.title}</h2>
          <p>{place.summary}</p>
          <p>Площадь: {place.area} м²</p>
          <p>Адрес: {place.address}</p>

          {/* Показывает действие с избранным согласно состоянию авторизации. */}
          <div className={styles.modalActions}>
            {status === "loading" ? (
              <p role="status">Проверяем вход…</p>
            ) : user ? (
              <button
                className={styles.favoriteButton}
                type="button"
                onClick={onToggleFavorite}
              >
                {isFavorite
                  ? "Удалить из избранного"
                  : "Добавить в избранное"}
              </button>
            ) : (
              <Link className={styles.loginLink} href="/auth/login">
                Войти, чтобы добавить в избранное
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}