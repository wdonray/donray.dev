import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// The shared IntersectionObserver mock in vitest.setup.ts never
// satisfies framer-motion's useInView, so sections only ever render
// in their off-screen state. Mock useInView on to cover the
// in-view state too.
vi.mock("framer-motion", async (importOriginal) => {
  const actual = await importOriginal<typeof import("framer-motion")>();
  return { ...actual, useInView: () => true };
});

import Experience from "./experience";
import Faq from "./faq";
import Skills from "./skills";

describe("Sections after scrolling into view", () => {
  it("renders Skills while in view", () => {
    render(<Skills />);
    expect(
      screen.getByRole("heading", { name: "Skills & Expertise" }),
    ).toBeInTheDocument();
  });

  it("renders Faq while in view", () => {
    render(<Faq />);
    expect(
      screen.getByRole("heading", { name: "Frequently asked questions" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { expanded: false }).length,
    ).toBeGreaterThan(0);
  });

  it("renders Experience while in view", () => {
    render(<Experience />);
    expect(
      screen.getByRole("heading", { name: "Experience" }),
    ).toBeInTheDocument();
  });
});
