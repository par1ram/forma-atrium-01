import type { ReactNode } from "react";

import { getDictionary } from "@/shared/config/i18n/server";

import { RootDocument } from "../_components/root-document";

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  const dictionary = getDictionary("en");

  return (
    <RootDocument
      locale="en"
      structuredDescription={dictionary.metadata.description}
    >
      {children}
    </RootDocument>
  );
}
