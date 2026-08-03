import type { Metadata } from "next";

import type { LandingDictionary } from "./dictionary";
import { getAlternateLocale, type SiteLocale } from "./locale";

export function createLocalizedMetadata({
  baseUrl,
  dictionary,
  locale,
}: {
  baseUrl: URL;
  dictionary: LandingDictionary;
  locale: SiteLocale;
}): Metadata {
  const canonical = `/${locale}`;
  const alternateLocale = getAlternateLocale(locale);

  return {
    metadataBase: baseUrl,
    title: dictionary.metadata.title,
    description: dictionary.metadata.description,
    applicationName: "FORMA Architecture",
    alternates: {
      canonical,
      languages: {
        en: "/en",
        ru: "/ru",
        "x-default": "/en",
      },
    },
    openGraph: {
      title: dictionary.metadata.title,
      description: dictionary.metadata.socialDescription,
      images: [
        {
          alt: dictionary.metadata.socialImageAlt,
          height: 630,
          url: `${canonical}/opengraph-image`,
          width: 1200,
        },
      ],
      locale: locale === "en" ? "en_US" : "ru_RU",
      alternateLocale: alternateLocale === "en" ? "en_US" : "ru_RU",
      type: "website",
      url: canonical,
    },
    twitter: {
      card: "summary_large_image",
      title: dictionary.metadata.title,
      description: dictionary.metadata.socialDescription,
      images: [`${canonical}/opengraph-image`],
    },
  };
}
