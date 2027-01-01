import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Hero from "./hero";

describe("Hero", () => {
  it("introduces Donray by name and role", () => {
    render(<Hero />);
    expect(
      screen.getByRole("heading", { name: /hi, i'm donray$/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Engineering Manager")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Frontend leadership for onboarding and billing, still in the code.",
      }),
    ).toBeInTheDocument();
  });

  it("shows selected proof without turning it into cards", () => {
    render(<Hero />);
    expect(screen.getByText("18.2k")).toBeInTheDocument();
    expect(screen.getByText("80.5%")).toBeInTheDocument();
    expect(
      screen.getByText("internal repos using shared frontend config"),
    ).toBeInTheDocument();
  });

  it("shows full years of experience since Jun 2019", () => {
    render(<Hero />);
    const now = new Date();
    const years = now.getFullYear() - 2019 - (now.getMonth() < 5 ? 1 : 0);
    expect(screen.getByText(`${years}+ years`)).toBeInTheDocument();
  });

  it("links to the hosted resume PDF", () => {
    render(<Hero />);
    const resume = screen.getByRole("link", {
      name: "View resume (opens in new tab)",
    });
    expect(resume).toHaveAttribute(
      "href",
      "https://donray-public.s3.us-east-1.amazonaws.com/Donray+Williams+Frontend+Engineer.pdf",
    );
    expect(resume).toHaveAttribute("target", "_blank");
    expect(resume).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("links to contact via email", () => {
    render(<Hero />);
    const contact = screen.getByRole("link", {
      name: /email me about a conversation/i,
    });
    expect(contact).toHaveAttribute("href", "mailto:donrayxwilliams@gmail.com");
  });

  it("renders the hero photo", () => {
    render(<Hero />);
    expect(
      screen.getByAltText("Donray Williams holding his son"),
    ).toBeInTheDocument();
  });
});
