export const siteLocales = ["en", "ru"] as const;

export type SiteLocale = (typeof siteLocales)[number];

export const defaultSiteLocale: SiteLocale = "en";
export const siteLocaleCookieName = "site-locale";
export const siteLocaleCookieMaxAge = 60 * 60 * 24 * 365;

export function isSiteLocale(value: unknown): value is SiteLocale {
  return typeof value === "string" && siteLocales.includes(value as SiteLocale);
}

function localeFromLanguageTag(tag: string): SiteLocale | null {
  const language = tag.trim().toLowerCase().split(/[;,_-]/)[0];
  return isSiteLocale(language) ? language : null;
}

export function resolveSiteLocale({
  acceptLanguage,
  cookieLocale,
  navigatorLanguages = [],
}: {
  acceptLanguage?: string | null;
  cookieLocale?: string | null;
  navigatorLanguages?: readonly string[];
}): SiteLocale {
  if (isSiteLocale(cookieLocale)) {
    return cookieLocale;
  }

  const acceptedLanguages = (acceptLanguage ?? "")
    .split(",")
    .map((entry, index) => {
      const [tag, ...parameters] = entry.split(";");
      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().startsWith("q="),
      );
      const quality = qualityParameter
        ? Number(qualityParameter.trim().slice(2))
        : 1;
      return {
        index,
        quality: Number.isFinite(quality) ? quality : 0,
        tag,
      };
    })
    .filter((entry) => entry.quality > 0)
    .sort(
      (left, right) =>
        right.quality - left.quality || left.index - right.index,
    )
    .map((entry) => entry.tag);

  for (const language of [...acceptedLanguages, ...navigatorLanguages]) {
    const locale = localeFromLanguageTag(language);
    if (locale) {
      return locale;
    }
  }

  return defaultSiteLocale;
}

export function getAlternateLocale(locale: SiteLocale): SiteLocale {
  return locale === "en" ? "ru" : "en";
}

export function getLocalizedPath(locale: SiteLocale, path = "") {
  const suffix = path && path !== "/" ? `/${path.replace(/^\/+/, "")}` : "";
  return `/${locale}${suffix}`;
}
