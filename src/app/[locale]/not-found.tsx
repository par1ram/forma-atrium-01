"use client";

import { useParams } from "next/navigation";

import { isSiteLocale } from "@/shared/config/i18n";
import { dictionaries } from "@/shared/config/i18n/model/dictionary";
import { ActionLink } from "@/shared/ui/action-control";

export default function NotFound() {
  const params = useParams<{ locale?: string }>();
  const locale = isSiteLocale(params.locale) ? params.locale : "en";
  const copy = dictionaries[locale].system;

  return (
    <main
      className="grid min-h-[100svh] place-items-center bg-ink px-layout py-20 text-text"
      id="main-content"
      tabIndex={-1}
    >
      <div className="max-w-xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          {copy.notFoundEyebrow}
        </p>
        <h1 className="mt-5 text-balance text-5xl font-light tracking-[-0.05em] sm:text-7xl">
          {copy.notFoundTitle}
        </h1>
        <ActionLink className="mt-8" href={"/" + locale} tone="light">
          {copy.returnAction}
        </ActionLink>
      </div>
    </main>
  );
}
