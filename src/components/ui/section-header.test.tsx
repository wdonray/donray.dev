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
    render(<SectionHeader id="work" title="Work" isInView={false} />);
    expect(screen.getByRole("heading", { name: "Work" })).toHaveAttribute(
      "id",
      "work",
    );
  });
});
