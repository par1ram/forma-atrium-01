import { ConfigurationRuntime } from "@/features/configure-building";
import { SmoothAnchorScroll } from "@/features/navigate-section";
import { AnalyticsObserver } from "@/features/track-analytics";
import { BureauCredibility } from "@/widgets/bureau-credibility";
import { ConfiguratorPanel } from "@/widgets/configurator-panel";
import { EstimateSummary } from "@/widgets/estimate-summary";
import { ExperienceLayer } from "@/widgets/hero-experience";
import { LandingHero } from "@/widgets/landing-hero";
import { LeadSection } from "@/widgets/lead-section";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";
import { StorySections } from "@/widgets/story-sections";

export function LandingView() {
  return (
    <>
      <ConfigurationRuntime />
      <SmoothAnchorScroll />
      <AnalyticsObserver />
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <LandingHero experience={<ExperienceLayer />} />
        <StorySections />
        <ConfiguratorPanel />
        <EstimateSummary />
        <BureauCredibility />
        <LeadSection />
      </main>
      <SiteFooter />
    </>
  );
}
