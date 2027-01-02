import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProjectCard, type Project } from "./projects";

const base: Project = {
  slug: "test",
  title: "Test Project",
  description: "A test project",
  technologies: ["TypeScript"],
};

describe("ProjectCard branches", () => {
  it("falls back to title for image alt", () => {
    render(<ProjectCard project={{ ...base, image: "/test.png" }} index={0} />);
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Test Project");
  });

  it("falls back to title for featured image alt", () => {
    render(
      <ProjectCard
        project={{ ...base, image: "/test.png" }}
        index={0}
        featured
      />,
    );
    expect(screen.getByRole("img")).toHaveAttribute("alt", "Test Project");
    expect(screen.getByText("Featured project")).toBeInTheDocument();
  });

  it("renders secondary GitHub button when url and github both exist", () => {
    render(
      <ProjectCard
        project={{
          ...base,
          url: "https://example.com",
          github: "https://github.com/example",
        }}
        index={0}
      />,
    );
    const links = screen.getAllByRole("link", { name: /github/i });
    expect(links.length).toBeGreaterThanOrEqual(1);
  });

  it("renders the archived site link when only archivedUrl exists", () => {
    render(
      <ProjectCard
        project={{
          ...base,
          archivedUrl: "https://web.archive.org/web/2025/https://example.com",
        }}
        index={0}
      />,
    );
    const link = screen.getByRole("link", { name: /archived site/i });
    expect(link).toHaveAttribute(
      "href",
      "https://web.archive.org/web/2025/https://example.com",
    );
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("still renders the project details link with no external url or github", () => {
    render(<ProjectCard project={base} index={0} />);
    expect(
      screen.getByRole("link", {
        name: /project details: test project/i,
      }),
    ).toHaveAttribute("href", "/projects/test");
  });

  it("shows a discontinued status label", () => {
    render(
      <ProjectCard project={{ ...base, status: "discontinued" }} index={0} />,
    );
    expect(screen.getByText("Discontinued")).toBeInTheDocument();
  });

  it("shows a maintenance status label", () => {
    render(
      <ProjectCard project={{ ...base, status: "maintenance" }} index={0} />,
    );
    expect(screen.getByText("Maintenance mode")).toBeInTheDocument();
  });

  it("names the external site link with the project and new tab", () => {
    render(
      <ProjectCard
        project={{ ...base, url: "https://example.com" }}
        index={0}
      />,
    );
    expect(
      screen.getByRole("link", {
        name: "Visit site: Test Project (opens in new tab)",
      }),
    ).toHaveAttribute("target", "_blank");
  });
});
