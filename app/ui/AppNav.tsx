"use client";

// Файл отображает навигационное меню и состояние авторизации пользователя.
import { useAuth } from "../providers/AuthProvider";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./AppNav.module.css";

// Массив ссылок основного меню.
const links = [
  { href: "/start", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/gallery", label: "Галерея" },
  { href: "/about", label: "О проекте" },
  { href: "/cabinet", label: "Кабинет" },
];

// Проверяет, соответствует ли текущий адрес ссылке меню.
function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Отображает меню, управляет его доступностью и действиями аккаунта.
export default function AppNav() {
  // Получаем текущий адрес страницы и маршрутизатор переходов.
  const pathname = usePathname();
  const router = useRouter();

  // Получаем состояние авторизации из общего провайдера.
  const { user, status, logout } = useAuth();

  // Хранит состояние открытия меню и сообщение об ошибке выхода.
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  // Ссылки на элементы меню для управления фокусом.
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navPanelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Закрывает меню и возвращает фокус на кнопку открытия.
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Завершает серверную сессию и сообщает пользователю о возможной ошибке.
  async function handleLogout() {
    setLogoutError(null);

    try {
      await logout();
      setMenuOpen(false);
      router.replace("/auth/login");
    } catch {
      setLogoutError("Не удалось выполнить выход. Попробуйте ещё раз.");
    }
  }

  // Управляет фокусом, прокруткой и клавиатурными событиями открытого меню.
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    // Запоминает и блокирует прокрутку основной страницы.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Переводит фокус на кнопку закрытия меню.
    closeButtonRef.current?.focus();

    // Закрывает меню клавишей Escape и ограничивает переходы клавишей Tab.
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements =
        navPanelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled)',
        );

      if (!focusableElements?.length) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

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

    // Удаляет обработчик и восстанавливает прокрутку при закрытии меню.
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, closeMenu]);

  return (
    <header className={styles.header}>
      {/* Логотип приложения. */}
      <Link className="brand" href="/start" onClick={closeMenu}>
        RemontPlan
      </Link>

      {/* Кнопка открытия и закрытия бургер-меню. */}
      <button
        ref={menuButtonRef}
        className={styles.burgerButton}
        type="button"
        aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        onClick={() => setMenuOpen((previous) => !previous)}
      >
        <span />
        <span />
        <span />
      </button>

      {/* Затемняющий фон открытого меню. */}
      {menuOpen && (
        <div
          className={styles.backdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeMenu();
            }
          }}
        />
      )}

      {/* Боковая панель навигации. */}
      <aside
        ref={navPanelRef}
        className={`${styles.navContent} ${
          menuOpen ? styles.navContentOpen : ""
        }`}
        id="main-navigation"
        role="dialog"
        aria-label="Меню сайта"
        aria-modal="true"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        {/* Заголовок меню и кнопка закрытия. */}
        <div className={styles.menuHeader}>
          <span>Меню</span>

          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            type="button"
            aria-label="Закрыть меню"
            onClick={closeMenu}
          >
            ×
          </button>
        </div>

        {/* Основные ссылки навигации. */}
        <nav aria-label="Основная навигация">
          <ul className={styles.navList}>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  className={`${styles.navLink} ${
                    isActive(pathname, link.href) ? styles.activeLink : ""
                  }`}
                  href={link.href}
                  aria-current={
                    isActive(pathname, link.href) ? "page" : undefined
                  }
                  onClick={closeMenu}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Область управления аккаунтом. */}
        <div className={styles.accountArea}>
          {status === "loading" ? (
            <span>Проверяем вход…</span>
          ) : user ? (
            <div className={styles.authSummary}>
              <span>{user.name}</span>

              <button
                className={styles.accountButton}
                type="button"
                onClick={handleLogout}
              >
                Выйти
              </button>
            </div>
          ) : (
            <Link
              className={styles.loginLink}
              href="/auth/login"
              onClick={closeMenu}
            >
              Войти
            </Link>
          )}

          {/* Показывает ошибку, если сервер не подтвердил выход. */}
          {logoutError && <p role="alert">{logoutError}</p>}
        </div>
      </aside>
    </header>
  );
}