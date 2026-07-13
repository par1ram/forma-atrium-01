import { StatusMessage } from "@/shared/ui/status-message";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="grid min-h-[100svh] place-items-center bg-ink px-layout text-text"
      id="main-content"
      tabIndex={-1}
    >
      <StatusMessage>Загружаем архитектурный проект…</StatusMessage>
    </main>
  );
}
