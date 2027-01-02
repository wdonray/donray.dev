import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "./button";

describe("Button", () => {
  it("defaults to a 44px minimum touch target", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" }).className).toContain(
      "min-h-11",
    );
  });

  it("keeps every size at or above 44px", () => {
    render(
      <>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Icon" />
      </>,
    );
    expect(screen.getByRole("button", { name: "Small" }).className).toContain(
      "min-h-11",
    );
    expect(screen.getByRole("button", { name: "Large" }).className).toContain(
      "min-h-12",
    );
    const icon = screen.getByRole("button", { name: "Icon" });
    expect(icon.className).toContain("size-11");
    expect(icon.className).toContain("min-w-11");
  });
});
