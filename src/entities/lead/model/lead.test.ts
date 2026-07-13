import { describe, expect, it } from "vitest";

import { leadContactSchema } from "./lead";

describe("leadContactSchema", () => {
  it("accepts an email-first contact", () => {
    expect(
      leadContactSchema.parse({
        comment: "",
        consent: true,
        consentedAt: "2026-06-22T12:00:00.000Z",
        contactPreference: "email",
        email: "client@example.com",
        name: "Анна",
        phone: "",
      }),
    ).toMatchObject({
      contactPreference: "email",
      email: "client@example.com",
      name: "Анна",
    });
  });

  it("requires a phone for phone-first contact", () => {
    const result = leadContactSchema.safeParse({
      consent: true,
      consentedAt: "2026-06-22T12:00:00.000Z",
      contactPreference: "phone",
      email: "client@example.com",
      name: "Анна",
      phone: "",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["phone"]);
  });
});
