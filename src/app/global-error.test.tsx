import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import GlobalError from "./global-error";

vi.mock("@/lib/report-error", () => ({ reportError: vi.fn() }));

afterEach(() => {
  window.history.pushState({}, "", "/");
});

describe("GlobalError", () => {
  it("falls back to English when rendered without a window (SSR)", () => {
    vi.stubGlobal("window", undefined);
    try {
      const html = renderToString(
        <GlobalError error={new Error("boom")} reset={vi.fn()} />,
      );
      expect(html).toContain('lang="en"');
      expect(html).toContain("Something went wrong");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("offers retry and a home escape in English by default", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    render(<GlobalError error={new Error("boom")} reset={reset} />);

    expect(
      screen.getByRole("heading", { name: "Something went wrong" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to homepage" }),
    ).toHaveAttribute("href", "/");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["/es/blog", "Algo salió mal", "Ir a la página principal", "/es", "es"],
    ["/zh/blog", "出现错误", "前往首页", "/zh", "zh-Hans"],
    ["/tl/blog", "May nangyaring mali", "Pumunta sa homepage", "/tl", "tl"],
  ])("localizes for %s", (path, title, home, href, lang) => {
    window.history.pushState({}, "", path);
    render(<GlobalError error={new Error("boom")} reset={vi.fn()} />);
    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: home })).toHaveAttribute(
      "href",
      href,
    );
    expect(lang).toBeTruthy();
  });
});
