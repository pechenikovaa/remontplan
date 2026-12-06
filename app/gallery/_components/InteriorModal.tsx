"use client";

// Файл показывает подробности интерьерного стиля и его состояние избранного.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../providers/AuthProvider";
import type { InteriorStyle } from "../../data/interiorStyles";
import styles from "./InteriorModal.module.css";

// Описывает данные, необходимые модальному окну интерьера.
type InteriorModalProps = {
  style: InteriorStyle;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
  returnFocusTo: HTMLButtonElement | null;
};

// Отображает выбранный интерьерный стиль в модальном окне.
export default function InteriorModal({
  style,
  isFavorite,
  onToggleFavorite,
  onClose,
  returnFocusTo,
}: InteriorModalProps) {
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
      const focusableElements = document.querySelectorAll<HTMLElement>(
        '[role="dialog"] button, [role="dialog"] a[href]',
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        return;
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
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
        aria-labelledby="interior-modal-title"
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
            src={style.image}
            alt={style.imageAlt}
            fill
            sizes="(max-width: 744px) calc(100vw - 24px), 720px"
            className={styles.image}
          />
        </div>

        <div className={styles.content}>
          <h2 id="interior-modal-title">{style.title}</h2>
          <p>{style.description}</p>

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
                Войдите, чтобы добавить в избранное
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}