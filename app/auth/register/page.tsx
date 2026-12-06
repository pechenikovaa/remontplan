"use client";

// Файл обрабатывает регистрацию и вход нового пользователя в приложение.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "../../providers/AuthProvider";

// Отображает форму регистрации.
export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  // Хранит поля формы, состояние отправки и сообщение об ошибке.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // Проверяет поля и передаёт их провайдеру авторизации.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Имя должно содержать не менее 2 символов.");
      return;
    }

    if (password.length < 8) {
      setError("Пароль должен содержать не менее 8 символов.");
      return;
    }

    if (password !== confirmation) {
      setError("Введённые пароли не совпадают.");
      return;
    }

    setPending(true);

    try {
      // Провайдер создаёт аккаунт, затем выполняет вход.
      await register(name.trim(), email.trim(), password);
      router.push("/gallery");
    } catch (value) {
      setError(
        value instanceof Error
          ? value.message
          : "Не удалось выполнить регистрацию.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="form-page">
      <h1>Регистрация</h1>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Имя</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />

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
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="confirmation">Повторите пароль</label>
        <input
          id="confirmation"
          type="password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={pending}>
          {pending ? "Регистрируем…" : "Зарегистрироваться"}
        </button>
      </form>

      <p>
        Уже есть аккаунт? <Link href="/auth/login">Войти</Link>
      </p>
    </main>
  );
}