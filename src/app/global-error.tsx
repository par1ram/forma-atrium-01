"use client";

import { useEffect } from "react";

import { errorReporter } from "@/shared/lib/error-reporting";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

const globalErrorStyles = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 2rem;
    background: #111311;
    color: #f0ece3;
    font-family: Arial, Helvetica, sans-serif;
  }
  main { max-width: 40rem; }
  p { line-height: 1.75; color: rgba(240, 236, 227, 0.72); }
  .eyebrow {
    color: #b87943;
    font-size: 0.75rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
  }
  h1 {
    margin: 1.25rem 0 0;
    font-size: clamp(3rem, 8vw, 5rem);
    font-weight: 300;
    letter-spacing: -0.05em;
    line-height: 0.95;
  }
  button {
    min-height: 44px;
    margin-top: 1.5rem;
    border: 1px solid rgba(240, 236, 227, 0.3);
    border-radius: 999px;
    padding: 0.75rem 1.25rem;
    background: rgba(232, 227, 216, 0.1);
    color: #f0ece3;
    font: inherit;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
  }
  button:hover { border-color: #f0ece3; background: #f0ece3; color: #111311; }
  button:focus-visible { outline: 2px solid #b87943; outline-offset: 4px; }
`;

export default function GlobalError({
  error,
  unstable_retry,
}: GlobalErrorProps) {
  const locale =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/ru")
      ? "ru"
      : "en";
  const copy =
    locale === "ru"
      ? {
          description: "Попробуйте загрузить проект ещё раз.",
          heading: "Страница временно недоступна.",
          retry: "Повторить",
          title: "Ошибка — FORMA Architecture",
        }
      : {
          description: "Try loading the project again.",
          heading: "The page is temporarily unavailable.",
          retry: "Try again",
          title: "Error — FORMA Architecture",
        };

  useEffect(() => {
    errorReporter.capture(error, {
      boundary: "global",
      digest: error.digest ?? "unavailable",
    });
  }, [error]);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <title>{copy.title}</title>
        <style>{globalErrorStyles}</style>
      </head>
      <body>
        <main>
          <p className="eyebrow">FORMA / SYSTEM</p>
          <h1>{copy.heading}</h1>
          <p>{copy.description}</p>
          <button onClick={unstable_retry} type="button">
            {copy.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
