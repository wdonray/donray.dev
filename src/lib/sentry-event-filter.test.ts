import type { ErrorEvent } from "@sentry/nextjs";
import { describe, expect, it } from "vitest";
import {
  filterNonBrowserRuntimeEvent,
  isNonBrowserRuntimeEvent,
} from "./sentry-event-filter";

function eventWithFilenames(...filenames: string[]): ErrorEvent {
  return {
    exception: {
      values: [
        {
          type: "TypeError",
          value: "Cannot read properties of undefined (reading 'toLowerCase')",
          stacktrace: {
            frames: filenames.map((filename) => ({ filename })),
          },
        },
      ],
    },
  } as ErrorEvent;
}

describe("isNonBrowserRuntimeEvent", () => {
  it("identifies the Obscura event from DONRAY-DEV-7", () => {
    const event = eventWithFilenames(
      "ext:core/01_core.js",
      "<script>",
      "<obscura:bootstrap>",
      "<script>",
    );

    expect(isNonBrowserRuntimeEvent(event)).toBe(true);
    expect(filterNonBrowserRuntimeEvent(event)).toBeNull();
  });

  it.each(["ext:core/01_core.js", "<obscura:bootstrap>"])(
    "identifies a non-browser runtime frame: %s",
    (filename) => {
      expect(isNonBrowserRuntimeEvent(eventWithFilenames(filename))).toBe(true);
    },
  );

  it("keeps errors from real browser application frames", () => {
    const event = eventWithFilenames(
      "https://www.donray.dev/_next/static/chunks/app.js",
    );

    expect(isNonBrowserRuntimeEvent(event)).toBe(false);
    expect(filterNonBrowserRuntimeEvent(event)).toBe(event);
  });

  it("keeps events without exception frames", () => {
    const event = {} as ErrorEvent;

    expect(isNonBrowserRuntimeEvent(event)).toBe(false);
    expect(filterNonBrowserRuntimeEvent(event)).toBe(event);
  });

  it.each([
    { exception: {} },
    { exception: { values: [{}] } },
    { exception: { values: [{ stacktrace: { frames: [{}] } }] } },
  ] as ErrorEvent[])("keeps incomplete exception data: %o", (event) => {
    expect(isNonBrowserRuntimeEvent(event)).toBe(false);
    expect(filterNonBrowserRuntimeEvent(event)).toBe(event);
  });
});
