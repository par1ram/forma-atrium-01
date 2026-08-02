"use client";

import { useEffect } from "react";

import {
  resolveSiteLocale,
  siteLocaleCookieMaxAge,
  siteLocaleCookieName,
} from "@/shared/config/i18n";

function readLocaleCookie() {
  return document.cookie
    .split(";")
    .map((entry) => entry.trim().split("="))
    .find(([name]) => name === siteLocaleCookieName)?.[1];
}

export default function RootLocaleRedirect() {
  useEffect(() => {
    const locale = resolveSiteLocale({
      cookieLocale: readLocaleCookie(),
      navigatorLanguages: navigator.languages,
    });
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${siteLocaleCookieName}=${locale}; Max-Age=${siteLocaleCookieMaxAge}; Path=/; SameSite=Lax${secure}`;
    window.location.replace(
      `/${locale}${window.location.search}${window.location.hash}`,
    );
  }, []);

  return <main aria-label="FORMA" className="min-h-[100svh] bg-black" />;
}
