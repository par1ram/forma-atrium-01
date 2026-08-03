import { describe, expect, it } from "vitest";

import { dictionaries } from "./dictionary";
import { createLocalizedMetadata } from "./metadata";

describe("localized metadata", () => {
  it("publishes canonical and hreflang links for English", () => {
    const metadata = createLocalizedMetadata({
      baseUrl: new URL("https://forma.example"),
      dictionary: dictionaries.en,
      locale: "en",
    });

    expect(metadata.alternates).toEqual({
      canonical: "/en",
      languages: {
        en: "/en",
        ru: "/ru",
        "x-default": "/en",
      },
    });
    expect(metadata.openGraph).toMatchObject({
      locale: "en_US",
      url: "/en",
    });
  });

  it("uses independent Russian metadata", () => {
    const metadata = createLocalizedMetadata({
      baseUrl: new URL("https://forma.example"),
      dictionary: dictionaries.ru,
      locale: "ru",
    });

    expect(metadata.description).toContain("резиденцию");
    expect(metadata.openGraph).toMatchObject({
      locale: "ru_RU",
      url: "/ru",
    });
  });
});
