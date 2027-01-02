import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SectionHeader } from "./section-header";

describe("SectionHeader", () => {
  it("renders the title when in view", () => {
    render(<SectionHeader id="about" title="About" isInView />);
    expect(screen.getByRole("heading", { name: "About" })).toHaveAttribute(
      "id",
      "about",
    );
  });

  it("renders an eyebrow when provided", () => {
    render(
      <SectionHeader
        id="projects"
        title="Projects"
        eyebrow="01 · Selected work"
        isInView
      />,
    );
    expect(screen.getByText("01 · Selected work")).toBeInTheDocument();
  });

  it("renders the title before it scrolls into view", () => {
    const { container } = render(
      <SectionHeader id="work" title="Work" eyebrow="02" isInView={false} />,
    );
    expect(screen.getByRole("heading", { name: "Work" })).toHaveAttribute(
      "id",
      "work",
    );
    // Visibility never depends on animation opacity (print, no-JS,
    // reduced motion, full-page screenshots before scrolling).
    expect(container.innerHTML).not.toContain("opacity");
  });
});
