export type ErrorContext = Readonly<Record<string, string | number | boolean>>;

export interface ErrorReporter {
  capture(error: unknown, context?: ErrorContext): void;
}

const sentryReporter: ErrorReporter = {
  capture: (error, context) => {
    const reportableError =
      error instanceof Error ? error : new Error("Unknown application error");

    if (process.env.NODE_ENV === "development") {
      console.error(
        "[error-reporting]",
        { name: reportableError.name },
        context,
      );
    }

    void import("@sentry/nextjs")
      .then((Sentry) => {
        Sentry.withScope((scope) => {
          for (const [key, value] of Object.entries(context ?? {})) {
            scope.setTag(key, value);
          }

          Sentry.captureException(reportableError);
        });
      })
      .catch(() => {
        if (process.env.NODE_ENV !== "development") {
          console.error(
            "[error-reporting:transport-unavailable]",
            { name: reportableError.name },
            context,
          );
        }
      });
  },
};

export const errorReporter = sentryReporter;
