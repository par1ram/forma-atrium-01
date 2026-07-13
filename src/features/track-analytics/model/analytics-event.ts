export const analyticsEventNames = [
  "landing_viewed",
  "hero_cta_clicked",
  "experience_mode_selected",
  "three_loading_started",
  "three_loading_succeeded",
  "three_loading_failed",
  "story_chapter_viewed",
  "explore_started",
  "hotspot_opened",
  "configurator_viewed",
  "config_option_selected",
  "configuration_reset",
  "estimate_viewed",
  "lead_form_started",
  "lead_submit_attempted",
  "lead_submit_succeeded",
  "lead_submit_failed",
  "fallback_used",
] as const;

export interface AnalyticsEvent {
  eventVersion: 1;
  name: (typeof analyticsEventNames)[number];
  properties: Record<string, string | number | boolean>;
}
