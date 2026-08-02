import "server-only";

import { dictionaries } from "./model/dictionary";
import type { SiteLocale } from "./model/locale";

export function getDictionary(locale: SiteLocale) {
  return dictionaries[locale];
}
