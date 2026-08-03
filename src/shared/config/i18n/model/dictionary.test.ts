import { describe, expect, it } from "vitest";

import { dictionaries } from "./dictionary";

function collectStrings(
  value: unknown,
  path: string[] = [],
): Array<{ path: string; value: string }> {
  if (typeof value === "string") {
    return [{ path: path.join("."), value }];
  }
  if (!value || typeof value !== "object") {
    return [];
  }

  return Object.entries(value).flatMap(([key, nested]) =>
    collectStrings(nested, [...path, key]),
  );
}

describe("English dictionary", () => {
  it("contains no accidental Cyrillic outside the Russian footer link", () => {
    const cyrillicStrings = collectStrings(dictionaries.en).filter(
      ({ value }) => /[А-Яа-яЁё]/.test(value),
    );

    expect(cyrillicStrings).toEqual([
      {
        path: "footer.alternateLanguage",
        value: "Русский",
      },
    ]);
  });

  it("keeps API errors independently localized", () => {
    expect(dictionaries.en.api.invalidRequest).toBe(
      "Check the highlighted fields and submit the enquiry again.",
    );
    expect(dictionaries.ru.api.invalidRequest).toBe(
      "Проверьте отмеченные поля и отправьте заявку ещё раз.",
    );
  });
});
