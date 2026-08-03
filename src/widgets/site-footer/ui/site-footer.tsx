import {
  getAlternateLocale,
  type LandingDictionary,
  type SiteLocale,
} from "@/shared/config/i18n";

export function SiteFooter({
  copy,
  locale,
}: {
  copy: LandingDictionary["footer"];
  locale: SiteLocale;
}) {
  const alternateLocale = getAlternateLocale(locale);

  return (
    <footer className="site-footer relative z-[6] bg-black px-layout py-10 text-text">
      <div className="mx-auto flex max-w-site flex-col gap-6 border-t border-text/12 pt-8 text-sm text-text/46 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="font-semibold tracking-[0.28em] text-text"
            translate="no"
          >
            FORMA
          </p>
          <p className="mt-3 max-w-md text-pretty leading-6">
            {copy.description}
          </p>
          <a
            className="mt-4 inline-block underline decoration-text/25 underline-offset-4 transition-colors hover:text-text"
            href={"/" + alternateLocale}
            hrefLang={alternateLocale}
          >
            {copy.alternateLanguage}
          </a>
        </div>
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-text/44">
          {copy.caseLabel}
          <span className="mt-2 block normal-case tracking-normal text-text/38">
            {copy.assetLabel}:{" "}
            <a
              className="underline decoration-text/25 underline-offset-4 transition-colors hover:text-text"
              href="https://sketchfab.com/3d-models/modern-coastal-hillside-villa-7aa1124e2f0a4013a16f61404deb8259"
              rel="noreferrer"
              target="_blank"
            >
              Modern Coastal Hillside Villa by Visthétique
            </a>{" "}
            · CC BY 4.0
          </span>
        </p>
      </div>
    </footer>
  );
}
