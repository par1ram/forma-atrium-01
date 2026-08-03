import { notFound } from "next/navigation";

import { isSiteLocale } from "@/shared/config/i18n";
import { getDictionary } from "@/shared/config/i18n/server";
import { LandingView } from "@/views/landing";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSiteLocale(locale)) {
    notFound();
  }

  return <LandingView dictionary={getDictionary(locale)} locale={locale} />;
}
