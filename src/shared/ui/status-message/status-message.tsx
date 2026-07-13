import type { ReactNode } from "react";

interface StatusMessageProps {
  children: ReactNode;
}

export function StatusMessage({ children }: StatusMessageProps) {
  return (
    <p
      aria-live="polite"
      className="font-mono text-xs uppercase tracking-[0.2em] text-muted"
    >
      {children}
    </p>
  );
}
