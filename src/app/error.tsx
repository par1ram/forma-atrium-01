"use client";

import { useEffect } from "react";

import { errorReporter } from "@/shared/lib/error-reporting";
import { Button } from "@/shared/ui/action-control";

interface ErrorPageProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

export default function ErrorPage({
  error,
  unstable_retry,
}: ErrorPageProps) {
  useEffect(() => {
    errorReporter.capture(error, {
      boundary: "root-route",
      digest: error.digest ?? "unavailable",
    });
  }, [error]);

  return (
    <main
      className="grid min-h-[100svh] place-items-center bg-ink px-layout py-20 text-text"
      id="main-content"
      tabIndex={-1}
    >
      <div className="max-w-xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Ошибка интерфейса
        </p>
        <h1 className="mt-5 text-balance text-5xl font-light tracking-[-0.05em] sm:text-7xl">
          Не удалось показать проект.
        </h1>
        <p className="mt-6 text-pretty leading-7 text-text/70">
          Попробуйте восстановить страницу. Если ошибка повторится, обновите
          вкладку — выбранная конфигурация будет доступна по ссылке.
        </p>
        <Button className="mt-8" onClick={unstable_retry} tone="light">
          Попробовать снова
        </Button>
      </div>
    </main>
  );
}
