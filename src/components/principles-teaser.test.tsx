import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PrinciplesTeaser from "./principles-teaser";

describe("PrinciplesTeaser", () => {
  it("shows the leadership path and links to the full principles", () => {
    render(<PrinciplesTeaser />);
    expect(
      screen.getByRole("heading", {
        name: "Set the path; they own the execution.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Read my principles" }),
    ).toHaveAttribute("href", "/principles");
  });
});
