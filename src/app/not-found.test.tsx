import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("./globals.css", () => ({}));
import RootNotFound from "./not-found";

describe("RootNotFound", () => {
  it("offers branded recovery links outside locale routes", () => {
    render(<RootNotFound />);
    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Go to homepage" }),
    ).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "View projects" })).toHaveAttribute(
      "href",
      "/#projects",
    );
    expect(screen.getByRole("link", { name: "Read the blog" })).toHaveAttribute(
      "href",
      "/blog",
    );
  });
});
