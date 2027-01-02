import React from "react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import Header from "./header";

let mockPathname = "/";
vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => React.createElement("a", { href, ...rest }, children),
  usePathname: () => mockPathname,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
  redirect: vi.fn(),
  getPathname: () => "/",
}));

describe("Header", () => {
  it("renders the brand link to the hero", () => {
    render(<Header />);
    const brand = screen.getByRole("link", { name: "donray.dev home" });
    expect(brand).toHaveAttribute("href", "/#hero");
    expect(brand).toHaveTextContent("donray.dev");
  });

  it("renders section navigation links in homepage order", () => {
    render(<Header />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const labels = Array.from(nav.querySelectorAll("a"))
      .map((a) => a.textContent?.trim())
      .filter(Boolean);
    expect(labels).toEqual([
      "Projects",
      "Experience",
      "Principles",
      "Skills",
      "Blog",
    ]);
    expect(screen.getByRole("link", { name: "Skills" })).toHaveAttribute(
      "href",
      "/#skills",
    );
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "href",
      "/#projects",
    );
  });

  it.each([
    ["/principles", "Principles"],
    ["/blog", "Blog"],
    ["/blog/some-post", "Blog"],
    ["/projects/patternspell", "Projects"],
  ])("marks %s current on the %s nav link", (pathname, label) => {
    mockPathname = pathname;
    render(<Header />);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute(
      "aria-current",
      "page",
    );
    mockPathname = "/";
  });

  it("marks nothing current on the homepage", () => {
    mockPathname = "/";
    render(<Header />);
    expect(screen.getByRole("link", { name: "Blog" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("renders external contact links", () => {
    render(<Header />);
    const github = screen.getByRole("link", {
      name: "Visit GitHub profile (opens in new tab)",
    });
    expect(github).toHaveAttribute("href", "https://github.com/wdonray");
    expect(github).toHaveAttribute("target", "_blank");

    const linkedin = screen.getByRole("link", {
      name: "Visit LinkedIn profile (opens in new tab)",
    });
    expect(linkedin).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/donrayxwilliams/",
    );
    expect(linkedin).toHaveAttribute("target", "_blank");

    const email = screen.getByRole("link", { name: "Contact via email" });
    expect(email).toHaveAttribute("href", "mailto:donrayxwilliams@gmail.com");
    expect(email).not.toHaveAttribute("target");
  });

  it("renders theme toggles for desktop and mobile", () => {
    render(<Header />);
    expect(
      screen.getAllByRole("button", {
        name: /toggle theme|switch to (dark|light) theme/i,
      }),
    ).toHaveLength(2);
  });

  it("renders a mobile menu trigger", () => {
    render(<Header />);
    expect(
      screen.getByRole("button", { name: "Open menu" }),
    ).toBeInTheDocument();
  });
});

describe("Header scroll behavior", () => {
  it("adds scrolled style after scrolling", async () => {
    const { unmount } = render(<Header />);
    const header = screen.getByRole("banner");

    // Simulate scrolling down.
    Object.defineProperty(window, "scrollY", { value: 100, writable: true });
    window.dispatchEvent(new Event("scroll"));
    // Second scroll clears the pending timeout (covers clearTimeout branch).
    window.dispatchEvent(new Event("scroll"));

    await new Promise((r) => setTimeout(r, 150));
    expect(header.className).toMatch(/scrolled|shadow|backdrop/i);

    // Scroll back to top.
    Object.defineProperty(window, "scrollY", { value: 0, writable: true });
    window.dispatchEvent(new Event("scroll"));
    await new Promise((r) => setTimeout(r, 150));

    unmount(); // covers cleanup with pending timeout
  });
});

describe("Header hide-on-scroll (mobile)", () => {
  const realMatchMedia = window.matchMedia;
  const realScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");

  function mockMobile(isMobile: boolean) {
    window.matchMedia = vi.fn().mockReturnValue({
      matches: isMobile,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }) as unknown as typeof window.matchMedia;
  }

  function setScrollY(y: number) {
    Object.defineProperty(window, "scrollY", { value: y, writable: true });
    window.dispatchEvent(new Event("scroll"));
  }

  afterEach(() => {
    window.matchMedia = realMatchMedia;
    if (realScrollY) Object.defineProperty(window, "scrollY", realScrollY);
  });

  it("hides on scroll down and reveals on scroll up (mobile)", async () => {
    mockMobile(true);
    const { unmount } = render(<Header />);
    const header = screen.getByRole("banner");

    setScrollY(200);
    await waitFor(() => expect(header.style.transform).toContain("-100%"));

    setScrollY(100);
    await waitFor(() => expect(header.style.transform).not.toContain("-100%"));

    unmount();
  });

  it("stays visible near the top (mobile)", async () => {
    mockMobile(true);
    const { unmount } = render(<Header />);
    const header = screen.getByRole("banner");

    setScrollY(100);
    // Give framer-motion a frame; near-top must not hide.
    await new Promise((r) => setTimeout(r, 50));
    expect(header.style.transform).not.toContain("-100%");

    unmount();
  });

  it("never hides on desktop", async () => {
    mockMobile(false);
    const { unmount } = render(<Header />);
    const header = screen.getByRole("banner");

    setScrollY(500);
    await new Promise((r) => setTimeout(r, 50));
    expect(header.style.transform).not.toContain("-100%");

    unmount();
  });

  it("stays visible while the mobile menu is open", async () => {
    mockMobile(true);
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(<Header />);
    const header = screen.getByRole("banner");

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await screen.findByRole("dialog");

    setScrollY(500);
    await waitFor(() => expect(header.style.transform).not.toContain("-100%"));
  });
});

describe("Header focus safety", () => {
  it("reveals and stays visible while focus is inside", async () => {
    const realMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }) as unknown as typeof window.matchMedia;
    try {
      render(<Header />);
      const header = screen.getByRole("banner");
      Object.defineProperty(window, "scrollY", {
        value: 200,
        writable: true,
      });
      window.dispatchEvent(new Event("scroll"));
      await waitFor(() => expect(header.style.transform).toContain("-100%"));

      screen.getByRole("link", { name: "donray.dev home" }).focus();
      await waitFor(() =>
        expect(header.style.transform).not.toContain("-100%"),
      );

      Object.defineProperty(window, "scrollY", {
        value: 400,
        writable: true,
      });
      window.dispatchEvent(new Event("scroll"));
      await new Promise((r) => setTimeout(r, 50));
      expect(header.style.transform).not.toContain("-100%");

      // Focus moving to another header link stays "within": still visible
      // on further scroll down.
      screen.getByRole("link", { name: "Blog" }).focus();
      Object.defineProperty(window, "scrollY", {
        value: 600,
        writable: true,
      });
      window.dispatchEvent(new Event("scroll"));
      await new Promise((r) => setTimeout(r, 50));
      expect(header.style.transform).not.toContain("-100%");

      // Focus leaving the header re-arms hide-on-scroll.
      const outside = document.createElement("button");
      document.body.appendChild(outside);
      outside.focus();
      Object.defineProperty(window, "scrollY", {
        value: 800,
        writable: true,
      });
      window.dispatchEvent(new Event("scroll"));
      await waitFor(() => expect(header.style.transform).toContain("-100%"));
      outside.remove();
    } finally {
      window.matchMedia = realMatchMedia;
    }
  });
});

describe("Header mobile sheet", () => {
  it("opens the sheet with navigation links", async () => {
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    render(<Header />);

    await user.click(screen.getByRole("button", { name: "Open menu" }));

    // Sheet content renders with the nav links.
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelector('a[href="/#skills"]')).not.toBeNull();

    // Close via the localized close button.
    const close = screen.getByRole("button", { name: "Close menu" });
    expect(close.className).toContain("size-11");
    await user.click(close);
  });
});
