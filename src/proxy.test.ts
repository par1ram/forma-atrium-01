import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

describe("locale proxy", () => {
  it("redirects root from cookie before Accept-Language", () => {
    const request = new NextRequest("https://forma.example/", {
      headers: {
        "accept-language": "en-US,en;q=0.9",
        cookie: "site-locale=ru",
      },
    });
    const response = proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://forma.example/ru",
    );
  });

  it("preserves the query string while choosing English by default", () => {
    const response = proxy(
      new NextRequest(
        "https://forma.example/?experience=high&package=comfort",
        { headers: { "accept-language": "de-DE" } },
      ),
    );

    expect(response.headers.get("location")).toBe(
      "https://forma.example/en?experience=high&package=comfort",
    );
  });

  it("persists the selected locale with the required cookie policy", () => {
    const response = proxy(
      new NextRequest("https://forma.example/en"),
    );
    const cookie = response.headers.get("set-cookie");

    expect(cookie).toContain("site-locale=en");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=31536000");
    expect(cookie).toContain("SameSite=lax");
    expect(cookie).toContain("Secure");
  });
});
