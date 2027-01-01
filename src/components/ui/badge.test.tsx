import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders as span by default", () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText("New").tagName).toBe("SPAN");
  });

  it("wraps long localized labels instead of clipping them", () => {
    render(<Badge>Maintenance mode</Badge>);
    const badge = screen.getByText("Maintenance mode");
    expect(badge.className).toContain("whitespace-normal");
    expect(badge.className).not.toContain("whitespace-nowrap");
  });

  it("renders as child slot when asChild", () => {
    render(
      <Badge asChild>
        <span data-testid="child">Child badge</span>
      </Badge>,
    );
    const el = screen.getByTestId("child");
    expect(el.tagName).toBe("SPAN");
    expect(el).toHaveAttribute("data-slot", "badge");
  });
});
