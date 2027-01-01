import type { ErrorEvent } from "@sentry/nextjs";

/**
 * Obscura is a headless scraping browser that runs page scripts through
 * deno_core. Its incomplete browser shim can throw inside framework code
 * even when the same page works in a real browser. Those events are
 * identifiable by deno_core's `ext:` module scheme and Obscura's bootstrap
 * frame, neither of which can appear in a visitor's browser.
 */
export function isNonBrowserRuntimeEvent(event: ErrorEvent): boolean {
  return (event.exception?.values ?? []).some((value) =>
    (value.stacktrace?.frames ?? []).some((frame) => {
      const filename = frame.filename ?? "";
      return filename.startsWith("ext:") || filename === "<obscura:bootstrap>";
    }),
  );
}

export function filterNonBrowserRuntimeEvent(
  event: ErrorEvent,
): ErrorEvent | null {
  return isNonBrowserRuntimeEvent(event) ? null : event;
}
