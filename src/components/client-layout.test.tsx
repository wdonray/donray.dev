import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ClientLayout from "./client-layout";

vi.mock("./analytics-tracker", () => ({ default: () => null }));
vi.mock("./version-reload-toast", () => ({ default: () => null }));
vi.mock("./error-toaster", () => ({ default: () => null }));

describe("ClientLayout", () => {
  it("provides a skip link to the main landmark", () => {
    render(
      <ClientLayout>
        <p>Page body</p>
      </ClientLayout>,
    );
    const skip = screen.getByRole("link", {
      name: "Skip to main content",
    });
    expect(skip).toHaveAttribute("href", "#main-content");
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
    expect(main).toHaveAttribute("tabindex", "-1");
    expect(main).toHaveTextContent("Page body");
  });
});
