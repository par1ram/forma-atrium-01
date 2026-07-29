import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { serverEnv } from "@/shared/config/env";
import { SkipLink } from "@/shared/ui/skip-link";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(serverEnv.NEXT_PUBLIC_SITE_URL),
  title: "ATRIUM 01 — FORMA Architecture",
  description:
    "Исследуйте частную резиденцию ATRIUM 01, выберите архитектурные решения и получите предварительную оценку проекта.",
  applicationName: "FORMA Architecture",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ATRIUM 01 — FORMA Architecture",
    description:
      "Интерактивная презентация частной резиденции: исследование, конфигурация и предварительный расчёт.",
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATRIUM 01 — FORMA Architecture",
    description:
      "Интерактивная архитектурная история, конфигуратор и предварительный расчёт.",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#111311",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const usesVercelTelemetry = process.env.VERCEL === "1";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    creator: {
      "@type": "Organization",
      name: "FORMA Architecture",
    },
    description:
      "Интерактивная презентация частной резиденции с 3D-историей, конфигуратором и предварительным расчётом.",
    inLanguage: "ru",
    name: "ATRIUM 01 — interactive architecture portfolio case",
  };

  return (
    <html
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      lang="ru"
    >
      <body className="min-h-full bg-ink text-text">
        <script
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(
              /</g,
              "\\u003c",
            ),
          }}
          type="application/ld+json"
        />
        <SkipLink href="#main-content">К содержанию</SkipLink>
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
