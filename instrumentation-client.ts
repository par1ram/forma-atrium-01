const sentryClient = process.env.NEXT_PUBLIC_SENTRY_DSN
  ? import("@sentry/nextjs")
  : null;

function reportSentryTransportFailure(error: unknown) {
  console.error("[sentry:client-transport-failed]", {
    name: error instanceof Error ? error.name : "UnknownError",
  });
}

void sentryClient
  ?.then((Sentry) => {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      sendDefaultPii: false,
      tracesSampleRate: 0,
    });
  })
  .catch(reportSentryTransportFailure);

export function onRouterTransitionStart(
  href: string,
  navigationType: string,
) {
  void sentryClient
    ?.then((Sentry) => {
      Sentry.captureRouterTransitionStart(href, navigationType);
    })
    .catch(reportSentryTransportFailure);
}
