import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageHeader, PageSectionHeading, PageShell } from "./page-header";

describe("PageHeader", () => {
  it("renders eyebrow, display title, and description without animation", () => {
    const { container } = render(
      <PageHeader
        eyebrow="Writing"
        title="Blog"
        description="Notes on building for the web."
      />,
    );
    expect(screen.getByText("Writing")).toBeInTheDocument();
    const title = screen.getByRole("heading", { level: 1, name: "Blog" });
    expect(title.className).toContain("font-display");
    expect(
      screen.getByText("Notes on building for the web."),
    ).toBeInTheDocument();
    // Headings must not depend on animation opacity: no inline opacity.
    expect(container.innerHTML).not.toContain("opacity");
  });

  it("supports a language tag on the title and meta children", () => {
    render(
      <PageHeader title="English title" titleLang="en">
        <p>Meta line</p>
      </PageHeader>,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "English title" }),
    ).toHaveAttribute("lang", "en");
    expect(screen.getByText("Meta line")).toBeInTheDocument();
  });
});

describe("PageShell", () => {
  it("uses the narrow reading column by default", () => {
    const { container } = render(<PageShell>Body</PageShell>);
    expect(container.firstChild).toHaveClass("max-w-3xl", "pt-24", "pb-16");
  });

  it("uses the wide column for data pages", () => {
    const { container } = render(<PageShell width="wide">Body</PageShell>);
    expect(container.firstChild).toHaveClass("max-w-4xl");
  });
});

describe("PageSectionHeading", () => {
  it("renders a display serif h2 with an id", () => {
    render(<PageSectionHeading id="faq">Questions</PageSectionHeading>);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Questions",
    });
    expect(heading).toHaveAttribute("id", "faq");
    expect(heading.className).toContain("font-display");
  });
});
