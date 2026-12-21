import * as Sentry from "@sentry/nextjs";

type ReportErrorOptions = {
  /** Where the error happened, e.g. "Header.handleMenuPhotoSelect" */
  location?: string;
  /** Extra structured context */
  extra?: Record<string, unknown>;
};

const TRANSIENT_FETCH_ERROR =
  /^(?:fetch failed|Failed to fetch(?: \([^)]+\))?|Load failed|NetworkError when attempting to fetch resource\.?)$/;

/**
 * Report an error to Sentry with a location tag and optional extras.
 * Every caught error in the app goes through here, except expected
 * transient request failures that callers already handle with a fallback.
 *
 * Safe to call anywhere (client or server). When Sentry has no DSN
 * configured, captureException is a no-op.
 */
export function reportError(
  error: unknown,
  options: ReportErrorOptions = {},
): void {
  // Aborted requests are benign user/system behavior, not errors.
  // TimeoutError is included: AbortSignal.timeout() rejects with it when a
  // fetch takes too long, which is the same transient network slowness the
  // AbortError guard exists for.
  if (
    error instanceof DOMException &&
    (error.name === "AbortError" || error.name === "TimeoutError")
  )
    return;
  // fetch() uses TypeError for network-level failures, with a different
  // message in Node and each browser family. Those failures are transient
  // external conditions (offline clients, DNS hiccups, upstream outages),
  // and the callers that catch them already render a fallback. Reporting
  // them only creates unactionable Sentry issues. Other TypeErrors still
  // report normally because they can indicate programming errors.
  if (error instanceof TypeError && TRANSIENT_FETCH_ERROR.test(error.message))
    return;
  const err = error instanceof Error ? error : new Error(String(error));
  Sentry.withScope((scope) => {
    if (options.location) scope.setTag("location", options.location);
    if (options.extra) scope.setExtras(options.extra);
    Sentry.captureException(err);
  });
}
