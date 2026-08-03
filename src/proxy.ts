import { type NextRequest, NextResponse } from "next/server";

import {
  isSiteLocale,
  resolveSiteLocale,
  siteLocaleCookieMaxAge,
  siteLocaleCookieName,
} from "@/shared/config/i18n";

function setLocaleCookie(response: NextResponse, request: NextRequest, locale: "en" | "ru") {
  response.cookies.set(siteLocaleCookieName, locale, {
    maxAge: siteLocaleCookieMaxAge,
    path: "/",
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
  });
  return response;
}

export function proxy(request: NextRequest) {
  const routeLocale = request.nextUrl.pathname.slice(1);

  if (isSiteLocale(routeLocale)) {
    return setLocaleCookie(NextResponse.next(), request, routeLocale);
  }

  const locale = resolveSiteLocale({
    acceptLanguage: request.headers.get("accept-language"),
    cookieLocale: request.cookies.get(siteLocaleCookieName)?.value,
  });
  const destination = request.nextUrl.clone();
  destination.pathname = `/${locale}`;

  return setLocaleCookie(NextResponse.redirect(destination, 307), request, locale);
}

export const config = {
  matcher: ["/", "/en", "/ru"],
};
