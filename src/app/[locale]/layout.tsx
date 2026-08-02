import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { serverEnv } from "@/shared/config/env";
import {
  createLocalizedMetadata,
  isSiteLocale,
  siteLocales,
} from "@/shared/config/i18n";
import { getDictionary } from "@/shared/config/i18n/server";

import { RootDocument } from "../_components/root-document";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return siteLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isSiteLocale(locale)) {
    notFound();
  }

  return createLocalizedMetadata({
    baseUrl: new URL(serverEnv.NEXT_PUBLIC_SITE_URL),
    dictionary: getDictionary(locale),
    locale,
  });
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#111311",
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isSiteLocale(locale)) {
    notFound();
  }
  const dictionary = getDictionary(locale);

  return (
    <RootDocument
      locale={locale}
      skipToContent={dictionary.navigation.skipToContent}
      structuredDescription={dictionary.metadata.description}
    >
      {children}
    </RootDocument>
  );
}
