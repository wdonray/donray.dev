import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Experience from "./experience";

describe("Experience", () => {
  it("renders the section heading", () => {
    render(<Experience />);
    expect(
      screen.getByRole("heading", { name: "Experience" }),
    ).toBeInTheDocument();
  });

  it("shows the four most recent companies up front", () => {
    render(<Experience />);
    expect(
      screen.getByRole("heading", { name: "Justworks" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cyclei" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Leaflink" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Stuller, Inc." }),
    ).toBeInTheDocument();
  });

  it("hides earlier experience until expanded", () => {
    render(<Experience />);
    expect(
      screen.queryByRole("heading", { name: "Gemvision Corporation" }),
    ).not.toBeInTheDocument();
  });

  it("marks the current role at Justworks", () => {
    render(<Experience />);
    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Engineering Manager" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Jun 2026 – Present")).toBeInTheDocument();
  });

  it("shows all three Justworks roles", () => {
    render(<Experience />);
    expect(
      screen.getByRole("heading", { name: "Engineering Manager" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Senior Software Engineer" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Software Engineer" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Mar 2023 – Dec 2023")).toBeInTheDocument();
    expect(screen.getByText("Dec 2023 – Jun 2026")).toBeInTheDocument();
  });

  it("describes the Engineering Manager role", () => {
    render(<Experience />);
    expect(
      screen.getByText(/player-coach leading a team of 4/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/two associates, one mid-level, one senior/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/18\.2k entry-page users in the trailing 30 days/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/80\.5% reaching the review step/i),
    ).toBeInTheDocument();
  });

  it("shows Leaflink starting April 2022", () => {
    render(<Experience />);
    expect(screen.getByText("Apr 2022 – Dec 2022")).toBeInTheDocument();
  });

  it("shows Justworks location and employment type", () => {
    render(<Experience />);
    expect(
      screen.getByText("Manhattan, New York, United States"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Full-time").length).toBeGreaterThan(0);
  });

  it("expands and collapses earlier experience", async () => {
    const user = userEvent.setup();
    render(<Experience />);

    const toggle = screen.getByRole("button", {
      name: /view earlier experience/i,
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "older-experiences");

    await user.click(toggle);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Gemvision Corporation" }),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("DevOps Engineer I")).toBeInTheDocument();
    expect(screen.getByText("Jan 2020 – Apr 2020")).toBeInTheDocument();
    expect(screen.getByText("Jun 2019 – Jan 2020")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /hide earlier experience/i }),
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("button", { name: /hide earlier experience/i }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Gemvision Corporation" }),
      ).not.toBeInTheDocument();
    });
  });
});

describe("Experience toggle edge cases", () => {
  it("does not force a scroll or move focus on expand", async () => {
    const { default: userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    const scrollSpy = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollSpy;
    render(<Experience />);

    const toggle = screen.getByRole("button", {
      name: /view earlier experience/i,
    });
    await user.click(toggle);

    expect(scrollSpy).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /hide earlier experience/i }),
    );
    window.HTMLElement.prototype.scrollIntoView = () => {};
  });
});
