import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "./footer";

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

describe("Footer", () => {
  it("shows the copyright with the current year", () => {
    render(<Footer />);
    expect(
      screen.getByText(`© ${new Date().getFullYear()} Donray Williams`),
    ).toBeInTheDocument();
  });

  it("links to the site pages", () => {
    render(<Footer />);
    const analytics = screen.getByRole("link", { name: "Analytics" });
    expect(analytics).toHaveAttribute("href", "/analytics");

    const version = screen.getByRole("link", { name: "Version" });
    expect(version).toHaveAttribute("href", "/version");

    const privacy = screen.getByRole("link", { name: "Privacy" });
    expect(privacy).toHaveAttribute("href", "/privacy");

    const terms = screen.getByRole("link", { name: "Terms" });
    expect(terms).toHaveAttribute("href", "/terms");
  });

  it("links to social profiles", () => {
    render(<Footer />);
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

    const email = screen.getByRole("link", { name: "Contact via email" });
    expect(email).toHaveAttribute("href", "mailto:donrayxwilliams@gmail.com");
    expect(email).not.toHaveAttribute("target");
  });

  it("links to Buy Me A Coffee in a new tab", () => {
    render(<Footer />);
    const coffee = screen.getByRole("link", {
      name: "Buy me a coffee (opens in new tab)",
    });
    expect(coffee).toHaveAttribute(
      "href",
      "https://buymeacoffee.com/donrayxwils",
    );
    expect(coffee).toHaveAttribute("target", "_blank");
    expect(coffee).toHaveAttribute("rel", "noopener noreferrer");
    // The reason is visible text, not only an icon or aria-label.
    expect(coffee).toHaveTextContent("Buy me a coffee");
  });

  it("marks the current footer page", () => {
    mockPathname = "/privacy";
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Terms" })).not.toHaveAttribute(
      "aria-current",
    );
    mockPathname = "/";
  });
});
