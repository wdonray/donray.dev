import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ProjectPage from "./page";

vi.mock("@/components/live-stats", () => ({
  LiveStats: () => null,
}));

describe("ProjectPage navigation", () => {
  it("offers back to projects and the next project in homepage order", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "patternspell" }),
      }),
    );
    const backLinks = screen.getAllByRole("link", {
      name: "Back to projects",
    });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of backLinks) {
      expect(link).toHaveAttribute("href", "/#projects");
    }
    expect(
      screen.getByRole("link", { name: "Next project: Hide Zero Cards" }),
    ).toHaveAttribute("href", "/projects/hide-zero-cards");
    expect(
      screen.getByRole("navigation", { name: "Project navigation" }),
    ).toBeInTheDocument();
  });

  it("wraps from the last project back to the first", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "cyclei" }),
      }),
    );
    expect(
      screen.getByRole("link", { name: "Next project: PatternSpell" }),
    ).toHaveAttribute("href", "/projects/patternspell");
    expect(screen.getByText("Discontinued")).toBeInTheDocument();
  });
});
