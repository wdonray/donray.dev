import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";
import { ModeToggle } from "./mode-toggle";

function renderToggle() {
  return render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ModeToggle />
    </ThemeProvider>,
  );
}

describe("ModeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.style.colorScheme = "";
  });

  it("switches to dark on the first click from the system theme", async () => {
    const user = userEvent.setup();
    renderToggle();

    const toggle = screen.getByRole("button", {
      name: /switch to (dark|light) theme/i,
    });
    await user.click(toggle);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Switch to light theme" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.classList.contains("light")).toBe(false);
  });

  it("switches back to light on the second click", async () => {
    const user = userEvent.setup();
    renderToggle();

    const toggle = screen.getByRole("button", {
      name: /switch to (dark|light) theme/i,
    });
    await user.click(toggle);
    await waitFor(() =>
      expect(document.documentElement.classList.contains("dark")).toBe(true),
    );

    await user.click(
      screen.getByRole("button", { name: "Switch to light theme" }),
    );
    await waitFor(() =>
      expect(document.documentElement.classList.contains("light")).toBe(true),
    );
    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("uses the generic label before the applied theme is known", () => {
    // Server rendering runs no effects, so neither resolvedTheme nor the
    // document class fallback is available yet.
    const html = renderToString(<ModeToggle className="extra" />);
    expect(html).toContain('aria-label="Toggle theme"');
    expect(html).not.toContain("aria-pressed");
    expect(html).toContain("extra");
  });

  it("replaces the server-rendered generic label after hydration", async () => {
    // Regression: the server renders "Toggle theme" because it cannot know
    // the visitor's theme. If the first client render already used the
    // state label, React hydration would leave the server aria-label in
    // the DOM while believing the new label was applied, so the button
    // stayed on "Toggle theme" until the theme changed.
    document.documentElement.classList.add("light");
    const container = document.createElement("div");
    container.innerHTML = renderToString(<ModeToggle />);
    document.body.appendChild(container);
    expect(container.querySelector("button")).toHaveAttribute(
      "aria-label",
      "Toggle theme",
    );

    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, <ModeToggle />);
    });

    await waitFor(() =>
      expect(container.querySelector("button")).toHaveAttribute(
        "aria-label",
        "Switch to dark theme",
      ),
    );
    expect(container.querySelector("button")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    act(() => root?.unmount());
    container.remove();
  });

  it("derives its state from the document class when resolvedTheme is unavailable", async () => {
    // Rendering without a provider reproduces an undefined resolvedTheme;
    // the class the inline theme script applied is the fallback.
    document.documentElement.classList.add("dark");
    const user = userEvent.setup();
    render(<ModeToggle />);

    const toggle = screen.getByRole("button", {
      name: "Switch to light theme",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Switch to dark theme" }),
      ).toHaveAttribute("aria-pressed", "false"),
    );
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("toggles from light even when persisting the theme throws", async () => {
    document.documentElement.classList.add("light");
    const setItem = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("storage unavailable");
      });
    const user = userEvent.setup();
    render(<ModeToggle />);

    const toggle = screen.getByRole("button", {
      name: "Switch to dark theme",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Switch to light theme" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    setItem.mockRestore();
  });

  it("tracks external document class changes until unmounted", async () => {
    document.documentElement.classList.add("light");
    const { unmount } = render(<ModeToggle />);
    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeInTheDocument();

    act(() => {
      document.documentElement.classList.replace("light", "dark");
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Switch to light theme" }),
      ).toHaveAttribute("aria-pressed", "true"),
    );

    unmount();
    act(() => {
      document.documentElement.classList.replace("dark", "light");
    });
    expect(
      screen.queryByRole("button", { name: /theme/i }),
    ).not.toBeInTheDocument();
  });
});
