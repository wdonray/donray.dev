import { render, screen, act } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { LiveStats } from "./live-stats";

const STATS = { pageViews: 1234, uniqueVisitors: 56 };

const PROPS = {
  endpoint: "/api/hzc-stats",
  sourceName: "hidezerocards.org's",
  sourceHref: "https://hidezerocards.org/analytics",
  external: true,
};

function mockFetchOnce(
  impl: () => Promise<{ ok: boolean; json: () => Promise<unknown> }>,
) {
  const fetch = vi.fn(impl);
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("LiveStats", () => {
  it("renders the stats once loaded", async () => {
    const fetch = mockFetchOnce(async () => ({
      ok: true,
      json: async () => STATS,
    }));
    render(<LiveStats {...PROPS} />);

    expect(fetch).toHaveBeenCalledWith("/api/hzc-stats");
    expect(await screen.findByText("Live stats")).toBeVisible();
    expect(await screen.findByText("1,234")).toBeVisible();
    expect(await screen.findByText("56")).toBeVisible();
    const link = screen.getByRole("link", {
      name: "public analytics (opens in new tab)",
    });
    expect(link).toHaveAttribute("href", "https://hidezerocards.org/analytics");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      screen.getByText("All time, from hidezerocards.org's", { exact: false }),
    ).toBeVisible();
  });

  it("renders an internal dashboard link when not external", async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => STATS,
    }));
    render(
      <LiveStats
        endpoint="/api/site-stats"
        sourceName="donray.dev's"
        sourceHref="/analytics"
      />,
    );

    const link = await screen.findByRole("link", {
      name: "public analytics",
    });
    expect(link).toHaveAttribute("href", "/analytics");
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("rel");
  });

  it("renders the caption without a link when there is no dashboard", async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => STATS,
    }));
    render(
      <LiveStats endpoint="/api/ps-stats" sourceName="patternspell.org" />,
    );

    expect(await screen.findByText("1,234")).toBeVisible();
    expect(
      screen.getByText("All time. Unique visitors are estimated", {
        exact: false,
      }),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "public analytics" }),
    ).not.toBeInTheDocument();
  });

  it("renders a signups card when the endpoint returns a signup count", async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => ({ ...STATS, signups: 789 }),
    }));
    render(
      <LiveStats endpoint="/api/ps-stats" sourceName="patternspell.org" />,
    );

    expect(await screen.findByText("Signups")).toBeVisible();
    expect(await screen.findByText("789")).toBeVisible();
    // The other two cards still render.
    expect(screen.getByText("1,234")).toBeVisible();
    expect(screen.getByText("56")).toBeVisible();
  });

  it("hides the signups card when the signup count is null", async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => ({ ...STATS, signups: null }),
    }));
    render(
      <LiveStats endpoint="/api/ps-stats" sourceName="patternspell.org" />,
    );

    expect(await screen.findByText("1,234")).toBeVisible();
    expect(screen.queryByText("Signups")).not.toBeInTheDocument();
  });

  it("shows a stable unavailable state: the endpoint is unavailable", async () => {
    mockFetchOnce(async () => ({
      ok: false,
      json: async () => ({ ok: false }),
    }));
    render(<LiveStats {...PROPS} />);
    await act(async () => {});
    expect(
      await screen.findByText("Live stats are unavailable right now."),
    ).toBeVisible();
  });

  it("shows a stable unavailable state: the payload is malformed", async () => {
    mockFetchOnce(async () => ({
      ok: true,
      json: async () => ({ pageViews: "lots" }),
    }));
    render(<LiveStats {...PROPS} />);
    await act(async () => {});
    expect(
      await screen.findByText("Live stats are unavailable right now."),
    ).toBeVisible();
  });

  it("shows a stable unavailable state: the request fails", async () => {
    mockFetchOnce(async () => {
      throw new Error("network down");
    });
    render(<LiveStats {...PROPS} />);
    await act(async () => {});
    expect(
      await screen.findByText("Live stats are unavailable right now."),
    ).toBeVisible();
  });

  it("does not update state after unmount", async () => {
    let resolveFetch!: (value: {
      ok: boolean;
      json: () => Promise<unknown>;
    }) => void;
    mockFetchOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );
    const { container, unmount } = render(<LiveStats {...PROPS} />);
    unmount();
    await act(async () => {
      resolveFetch({ ok: true, json: async () => STATS });
    });
    expect(container).toBeEmptyDOMElement();
  });

  it("does not update state after unmount on failure", async () => {
    let rejectFetch!: (reason: unknown) => void;
    mockFetchOnce(
      () =>
        new Promise((_, reject) => {
          rejectFetch = reject;
        }),
    );
    const { container, unmount } = render(<LiveStats {...PROPS} />);
    unmount();
    await act(async () => {
      rejectFetch(new Error("network down"));
    });
    expect(container).toBeEmptyDOMElement();
  });
});
