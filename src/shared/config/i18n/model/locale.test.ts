import { describe, expect, it } from "vitest";

import {
  getAlternateLocale,
  getLocalizedPath,
  resolveSiteLocale,
} from "./locale";

describe("site locale policy", () => {
  it("gives the cookie precedence over language headers", () => {
    expect(
      resolveSiteLocale({
        acceptLanguage: "en-US,en;q=0.9",
        cookieLocale: "ru",
      }),
    ).toBe("ru");
  });

  it("respects Accept-Language quality and regional tags", () => {
    expect(
      resolveSiteLocale({
        acceptLanguage: "de-DE;q=1,ru-RU;q=0.9,en;q=0.4",
      }),
    ).toBe("ru");
  });

  it("uses navigator languages and then English fallback", () => {
    expect(
      resolveSiteLocale({ navigatorLanguages: ["fr-FR", "ru-RU"] }),
    ).toBe("ru");
    expect(resolveSiteLocale({ navigatorLanguages: ["fr-FR"] })).toBe(
      "en",
    );
  });

  it("builds canonical paths and alternate locales", () => {
    expect(getLocalizedPath("en")).toBe("/en");
    expect(getLocalizedPath("ru", "brief")).toBe("/ru/brief");
    expect(getAlternateLocale("en")).toBe("ru");
  });
});
