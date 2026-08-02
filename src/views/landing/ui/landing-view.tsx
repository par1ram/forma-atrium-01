import { ConfigurationRuntime } from "@/features/configure-building";
import { SmoothAnchorScroll } from "@/features/navigate-section";
import { AnalyticsObserver } from "@/features/track-analytics";
import type {
  LandingDictionary,
  SiteLocale,
} from "@/shared/config/i18n";
import { BureauCredibility } from "@/widgets/bureau-credibility";
import { ConfiguratorPanel } from "@/widgets/configurator-panel";
import { EstimateSummary } from "@/widgets/estimate-summary";
import { ExperienceLayer } from "@/widgets/hero-experience";
import { LandingHero } from "@/widgets/landing-hero";
import { LeadSection } from "@/widgets/lead-section";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";
import { StorySections } from "@/widgets/story-sections";

export function LandingView({
  dictionary,
  locale,
}: {
  dictionary: LandingDictionary;
  locale: SiteLocale;
}) {
  return (
    <>
      <ConfigurationRuntime />
      <SmoothAnchorScroll />
      <AnalyticsObserver />
      <SiteHeader copy={dictionary.navigation} />
      <main id="main-content" tabIndex={-1}>
        <LandingHero
          copy={dictionary.hero}
          experience={<ExperienceLayer copy={dictionary.experience} />}
        />
        <StorySections copy={dictionary} />
        <ConfiguratorPanel copy={dictionary.configurator} locale={locale} />
        <EstimateSummary copy={dictionary.estimate} locale={locale} />
        <BureauCredibility copy={dictionary.approach} />
        <LeadSection
          copy={{
            api: dictionary.api,
            leadForm: dictionary.leadForm,
            leadSection: dictionary.leadSection,
            validation: dictionary.validation,
          }}
          locale={locale}
        />
      </main>
      <SiteFooter copy={dictionary.footer} locale={locale} />
    </>
  );
}
