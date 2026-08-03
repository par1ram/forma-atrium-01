import type { MetadataRoute } from "next";

import { serverEnv } from "@/shared/config/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = new URL(serverEnv.NEXT_PUBLIC_SITE_URL);

  return {
    rules: { allow: "/", userAgent: "*" },
    sitemap: new URL("/sitemap.xml", baseUrl).toString(),
  };
}
