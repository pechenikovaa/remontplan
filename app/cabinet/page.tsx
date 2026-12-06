// Файл показывает данные пользователя и действия личного кабинета.
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../providers/AuthProvider";

// Отображает личный кабинет на основе состояния общего провайдера.
export default function CabinetPage() {
  const router = useRouter();
  const { user, status, authError, refresh, logout } = useAuth();

  // Хранит сообщение об ошибке при попытке выйти.
  const [logoutError, setLogoutError] = useState("");

  // Завершает сессию через общий провайдер и открывает страницу входа.
  async function handleLogout() {
    setLogoutError("");

    try {
      await logout();
      router.replace("/auth/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Не удалось выполнить выход.",
      );
    }
  }

  // Пока провайдер проверяет сессию, показываем состояние загрузки.
  if (status === "loading") {
    return (
      <main>
        <h1>Личный кабинет</h1>
        <p role="status">Загрузка личного кабинета...</p>
      </main>
    );
  }

  // Для гостя показываем ссылку на вход; при ошибке проверки можно повторить запрос.
  if (!user) {
    return (
      <main>
        <h1>Личный кабинет</h1>

        {authError ? (
          <>
            <p className="form-error" role="alert">
              {authError}
            </p>
            <button type="button" onClick={() => void refresh()}>
              Повторить проверку
            </button>
          </>
        ) : (
          <p>Вы не вошли в систему.</p>
        )}

        <p>
          <Link href="/auth/login">Войти</Link>
        </p>
      </main>
    );
  }

  // Показываем данные подтверждённого пользователя.
  return (
    <main>
      <h1>Личный кабинет</h1>

      <p>Здравствуйте, {user.name}!</p>
      <p>Email: {user.email}</p>

      {logoutError && (
        <p className="form-error" role="alert">
          {logoutError}
        </p>
      )}

      <button type="button" onClick={handleLogout}>
        Выйти
      </button>
    </main>
  );
}