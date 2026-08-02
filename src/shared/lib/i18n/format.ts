import type { SiteLocale } from "@/shared/config/i18n";

function intlLocale(locale: SiteLocale) {
  return locale === "en" ? "en-GB" : "ru-RU";
}

export function formatCompactCurrency(
  locale: SiteLocale,
  value: number,
) {
  return new Intl.NumberFormat(intlLocale(locale), {
    compactDisplay: "short",
    currency: "EUR",
    maximumFractionDigits: 1,
    notation: "compact",
    style: "currency",
  }).format(value);
}

export function formatArea(locale: SiteLocale, value: number) {
  const amount = new Intl.NumberFormat(intlLocale(locale)).format(value);
  return amount + " " + (locale === "en" ? "m²" : "м²");
}

export function formatMonths(locale: SiteLocale, value: number) {
  const amount = new Intl.NumberFormat(intlLocale(locale)).format(value);
  return amount + " " + (locale === "en" ? "mo." : "мес.");
}

export function formatPricingVersion(
  locale: SiteLocale,
  value: string,
) {
  const date = new Date(value + "T00:00:00Z");
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(date);
}
