"use client";

// Файл обрабатывает вход пользователя и показывает ошибки авторизации.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "../../providers/AuthProvider";

// Отображает форму входа.
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  // Хранит введённые данные, состояние отправки и сообщение об ошибке.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Передаёт данные провайдеру и показывает результат входа.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      await login(email.trim(), password);
      router.push("/gallery");
    } catch (value) {
      setError(
        value instanceof Error
          ? value.message
          : "Не удалось выполнить вход.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="form-page">
      <h1>Вход</h1>
      <p className="demo-warning">
        Войдите с email и паролем, указанными при регистрации.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />

        <label htmlFor="password">Пароль</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          minLength={8}
          required
        />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={pending}>
          {pending ? "Входим…" : "Войти"}
        </button>
      </form>

      <p>
        Нет аккаунта? <Link href="/auth/register">Регистрация</Link>
      </p>
    </main>
  );
}