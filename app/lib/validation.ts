// Файл нормализует email и проверяет данные регистрации.
export type RegistrationInput = {
  name: unknown;
  email: unknown;
  password: unknown;
};

export type RegistrationData = {
  name: string;
  email: string;
  password: string;
};

export type RegistrationValidation = {
  data: RegistrationData | null;
  errors: string[];
};

// Убирает пробелы по краям и приводит email к нижнему регистру.
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Проверяет и нормализует данные, присланные формой регистрации.
export function validateRegistration(
  input: RegistrationInput,
): RegistrationValidation {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email =
    typeof input.email === "string" ? normalizeEmail(input.email) : "";
  const password =
    typeof input.password === "string" ? input.password : "";

  const errors: string[] = [];

  if (name.length < 2) {
    errors.push("Имя должно содержать не менее 2 символов.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Укажите корректный email.");
  }

  if (password.length < 8) {
    errors.push("Пароль должен содержать не менее 8 символов.");
  }

  if (errors.length > 0) {
    return { data: null, errors };
  }

  return {
    data: { name, email, password },
    errors,
  };
}