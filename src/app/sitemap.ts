import type { MetadataRoute } from "next";

import { serverEnv } from "@/shared/config/env";
import { siteLocales } from "@/shared/config/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = new URL(serverEnv.NEXT_PUBLIC_SITE_URL);
  const languages = {
    en: new URL("/en", baseUrl).toString(),
    ru: new URL("/ru", baseUrl).toString(),
    "x-default": new URL("/en", baseUrl).toString(),
  };

  return siteLocales.map((locale) => ({
    alternates: { languages },
    changeFrequency: "monthly",
    priority: 1,
    url: new URL("/" + locale, baseUrl).toString(),
  }));
}
