import { describe, expect, it } from "vitest";

import { dictionaries } from "@/shared/config/i18n/model/dictionary";

import { localizeLeadIssues } from "./localize-lead-issues";

const issues = [
  { message: "name_too_short", path: ["contact", "name"] },
  { message: "unknown_code", path: ["contact", "email"] },
];

describe("localizeLeadIssues", () => {
  it("maps stable validation codes to English user-facing errors", () => {
    expect(
      localizeLeadIssues(issues, dictionaries.en.validation),
    ).toEqual({
      email: ["Check this field."],
      name: ["Enter a name of at least 2 characters."],
    });
  });

  it("maps the same validation codes to Russian user-facing errors", () => {
    expect(
      localizeLeadIssues(issues, dictionaries.ru.validation),
    ).toEqual({
      email: ["Проверьте это поле."],
      name: ["Укажите имя — минимум 2 символа."],
    });
  });
});
