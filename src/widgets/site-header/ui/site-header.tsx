import { ActionLink } from "@/shared/ui/action-control";
import type { LandingDictionary } from "@/shared/config/i18n";

export function SiteHeader({
  copy,
}: {
  copy: LandingDictionary["navigation"];
}) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 px-layout pt-safe">
      <div className="mx-auto flex max-w-site items-center justify-between border-b border-text/10 py-5">
        <a
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold tracking-[0.28em] text-text transition-opacity duration-200 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text"
          href="#top"
          translate="no"
        >
          FORMA
        </a>
        <div className="flex items-center">
          <ActionLink href="#configurator" tone="light">
            {copy.calculate}
          </ActionLink>
        </div>
      </div>
    </header>
  );
}
