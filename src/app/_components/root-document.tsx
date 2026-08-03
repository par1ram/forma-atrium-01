import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

import type { SiteLocale } from "@/shared/config/i18n";
import { SkipLink } from "@/shared/ui/skip-link";

import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

interface RootDocumentProps {
  children: ReactNode;
  locale: SiteLocale;
  skipToContent?: string;
  structuredDescription: string;
}

export function RootDocument({
  children,
  locale,
  skipToContent,
  structuredDescription,
}: RootDocumentProps) {
  const usesVercelTelemetry = process.env.VERCEL === "1";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    creator: {
      "@type": "Organization",
      name: "FORMA Architecture",
    },
    description: structuredDescription,
    inLanguage: locale,
    name: "ATRIUM 01 — interactive architecture portfolio case",
  };

  return (
    <html
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      lang={locale}
    >
      <body className="min-h-full bg-ink text-text">
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
          type="application/ld+json"
        />
        {skipToContent ? (
          <SkipLink href="#main-content">{skipToContent}</SkipLink>
        ) : null}
        {usesVercelTelemetry ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
