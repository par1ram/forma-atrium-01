import {
  analyticsEventNames,
  type AnalyticsEvent,
} from "../model/analytics-event";

export interface AnalyticsTransport {
  send(event: AnalyticsEvent): void;
}

export function createAnalytics(transport: AnalyticsTransport) {
  return {
    track(event: AnalyticsEvent) {
      if (
        event.eventVersion !== 1 ||
        !analyticsEventNames.includes(event.name)
      ) {
        return;
      }

      try {
        transport.send(event);
      } catch {
        // Analytics must never interrupt the product flow.
      }
    },
  };
}

export const noopAnalytics = createAnalytics({
  send: () => undefined,
});
