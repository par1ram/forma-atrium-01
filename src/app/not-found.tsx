import { ActionLink } from "@/shared/ui/action-control";

export default function NotFound() {
  return (
    <main
      className="grid min-h-[100svh] place-items-center bg-ink px-layout py-20 text-text"
      id="main-content"
      tabIndex={-1}
    >
      <div className="max-w-xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          404 / Нет такого пространства
        </p>
        <h1 className="mt-5 text-balance text-5xl font-light tracking-[-0.05em] sm:text-7xl">
          Эта часть проекта пока не существует.
        </h1>
        <ActionLink className="mt-8" href="/" tone="light">
          Вернуться к ATRIUM 01
        </ActionLink>
      </div>
    </main>
  );
}
