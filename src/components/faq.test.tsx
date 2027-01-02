import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Faq from "./faq";

describe("Faq", () => {
  it("puts each disclosure button inside a heading", async () => {
    const user = userEvent.setup();
    render(<Faq />);

    const buttons = screen.getAllByRole("button", { expanded: false });
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.closest("h3")).not.toBeNull();
      expect(button).toHaveAttribute("aria-controls");
    }

    await user.click(buttons[0]);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "true");
    const panelId = buttons[0].getAttribute("aria-controls");
    const panel = document.getElementById(panelId as string);
    expect(panel).not.toBeNull();
    // Panels are plain content, not noisy landmark regions.
    expect(panel).not.toHaveAttribute("role");

    // Clicking again closes the disclosure.
    await user.click(buttons[0]);
    expect(buttons[0]).toHaveAttribute("aria-expanded", "false");
  });
});
