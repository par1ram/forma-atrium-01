"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

import { isSiteLocale } from "@/shared/config/i18n";
import { dictionaries } from "@/shared/config/i18n/model/dictionary";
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
  const params = useParams<{ locale?: string }>();
  const locale = isSiteLocale(params.locale) ? params.locale : "en";
  const copy = dictionaries[locale].system;

  useEffect(() => {
    errorReporter.capture(error, {
      boundary: "localized-route",
      digest: error.digest ?? "unavailable",
      locale,
    });
  }, [error, locale]);

  return (
    <main
      className="grid min-h-[100svh] place-items-center bg-ink px-layout py-20 text-text"
      id="main-content"
      tabIndex={-1}
    >
      <div className="max-w-xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {copy.errorEyebrow}
        </p>
        <h1 className="mt-5 text-balance text-5xl font-light tracking-[-0.05em] sm:text-7xl">
          {copy.errorTitle}
        </h1>
        <p className="mt-6 text-pretty leading-7 text-text/70">
          {copy.errorDescription}
        </p>
        <Button className="mt-8" onClick={unstable_retry} tone="light">
          {copy.retryAction}
        </Button>
      </div>
    </main>
  );
}
