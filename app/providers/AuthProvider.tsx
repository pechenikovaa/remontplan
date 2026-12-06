"use client";

// Файл хранит состояние авторизации и связывает его с серверными маршрутами.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

// Описывает безопасные данные пользователя, которые сервер возвращает клиенту.
export type UserDTO = {
  id: string;
  name: string;
  email: string;
};

// Описывает состояния проверки авторизации.
export type AuthStatus = "loading" | "authenticated" | "guest";

// Описывает данные и действия, доступные компонентам через контекст.
type AuthContextValue = {
  user: UserDTO | null;
  status: AuthStatus;
  authError: string | null;
  refresh: () => Promise<UserDTO | null>;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<UserDTO>;
  logout: () => Promise<void>;
};

// Описывает возможный ответ серверных маршрутов авторизации.
type AuthResponse = {
  user?: UserDTO | null;
  error?: string;
};

// Создаёт общий контекст авторизации для компонентов приложения.
const AuthContext = createContext<AuthContextValue | null>(null);

// Преобразует ответ сервера в JSON или возвращает пустой объект.
async function readAuthResponse(
  response: Response,
): Promise<AuthResponse> {
  try {
    return (await response.json()) as AuthResponse;
  } catch {
    return {};
  }
}

// Загружает пользователя по сессионной cookie.
async function fetchCurrentUser(): Promise<UserDTO | null> {
  const response = await fetch("/api/auth/me", {
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = await readAuthResponse(response);

  // Поддерживает ответ 401 от старой версии маршрута.
  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(data.error ?? "Не удалось проверить авторизацию.");
  }

  return data.user ?? null;
}

// Предоставляет состояние авторизации дочерним компонентам.
export default function AuthProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [authError, setAuthError] = useState<string | null>(null);

  // Повторно проверяет сессию по запросу компонента.
  const refresh = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();

      setAuthError(null);
      setUser(currentUser);
      setStatus(currentUser ? "authenticated" : "guest");

      return currentUser;
    } catch (error) {
      setUser(null);
      setStatus("guest");
      setAuthError(
        error instanceof Error
          ? error.message
          : "Не удалось проверить авторизацию.",
      );

      return null;
    }
  }, []);

  // Выполняет вход и обновляет состояние после ответа сервера.
  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await readAuthResponse(response);

    if (!response.ok || !data.user) {
      throw new Error(data.error ?? "Не удалось выполнить вход.");
    }

    setUser(data.user);
    setStatus("authenticated");
    return data.user;
  }, []);

  // Создаёт аккаунт, затем входит в него и сохраняет подтверждённого пользователя.
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      setAuthError(null);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await readAuthResponse(response);

      if (!response.ok || !data.user) {
        throw new Error(data.error ?? "Не удалось выполнить регистрацию.");
      }

      return login(email, password);
    },
    [login],
  );

  // Завершает сессию на сервере и переводит приложение в состояние гостя.
  const logout = useCallback(async () => {
    setAuthError(null);

    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    const data = await readAuthResponse(response);

    if (!response.ok) {
      throw new Error(data.error ?? "Не удалось выполнить выход.");
    }

    setUser(null);
    setStatus("guest");
  }, []);

  // Проверяет сессию после ответа сервера, не вызывая refresh напрямую из эффекта.
  useEffect(() => {
    let isMounted = true;

    async function loadInitialUser() {
      try {
        const currentUser = await fetchCurrentUser();

        if (!isMounted) {
          return;
        }

        setAuthError(null);
        setUser(currentUser);
        setStatus(currentUser ? "authenticated" : "guest");
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setUser(null);
        setStatus("guest");
        setAuthError(
          error instanceof Error
            ? error.message
            : "Не удалось проверить авторизацию.",
        );
      }
    }

    void loadInitialUser();

    // Не обновляет состояние, если провайдер уже размонтирован.
    return () => {
      isMounted = false;
    };
  }, []);

  // Создаёт значение контекста для компонентов приложения.
  const value = useMemo(
    () => ({
      user,
      status,
      authError,
      refresh,
      login,
      register,
      logout,
    }),
    [user, status, authError, refresh, login, register, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// Возвращает контекст авторизации или сообщает, если компонент вне провайдера.
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider.");
  }

  return context;
}