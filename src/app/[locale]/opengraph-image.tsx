import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";

import { isSiteLocale } from "@/shared/config/i18n";
import { getDictionary } from "@/shared/config/i18n/server";

export const contentType = "image/png";
export const size = { height: 630, width: 1200 };

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSiteLocale(locale)) {
    notFound();
  }
  const dictionary = getDictionary(locale);

  return new ImageResponse(
    (
      <div
        style={{
          background:
            "radial-gradient(circle at 78% 24%, #30445c 0%, #151c24 36%, #080b0d 74%), #080b0d",
          color: "#f0ece3",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            justifyContent: "space-between",
            letterSpacing: "0.28em",
            textTransform: "uppercase",
          }}
        >
          <span>FORMA</span>
          <span style={{ color: "rgba(240,236,227,0.58)" }}>
            {dictionary.hero.eyebrow}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              color: "rgba(240,236,227,0.58)",
              fontSize: 18,
              letterSpacing: "0.18em",
              marginBottom: 22,
              textTransform: "uppercase",
            }}
          >
            {locale === "en"
              ? "Interactive architecture"
              : "Интерактивная архитектура"}
          </span>
          <span
            style={{
              fontSize: 142,
              fontWeight: 300,
              letterSpacing: "-0.065em",
              lineHeight: 0.82,
            }}
          >
            ATRIUM 01
          </span>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(240,236,227,0.24)",
            color: "rgba(240,236,227,0.72)",
            display: "flex",
            fontSize: 22,
            justifyContent: "space-between",
            paddingTop: 24,
          }}
        >
          <span>{dictionary.metadata.socialTagline}</span>
          <span>2026</span>
        </div>
      </div>
    ),
    size,
  );
}
