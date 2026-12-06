// Задаёт общую HTML-оболочку приложения и подключает авторизацию для всех страниц.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import AuthProvider from "./providers/AuthProvider";
import AppNav from "./ui/AppNav";
import "./globals.css";

// Задаёт заголовок и описание приложения.
export const metadata: Metadata = {
  title: "RemontPlan",
  description: "Учебный проект на Next.js",
};

// Описывает дочернее содержимое корневого layout.
type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

// Оборачивает страницы приложения в общий провайдер авторизации.
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ru">
      <body>
        <AuthProvider>
          <AppNav />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}