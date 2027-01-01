import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BlogPostPage from "./page";

// MDX rendering and view counts are covered elsewhere; stub them so the
// page shell (back link, date, lang) renders synchronously.
vi.mock("next-mdx-remote/rsc", () => ({
  MDXRemote: () => <div>Post body</div>,
}));
vi.mock("@/components/view-count", () => ({ default: () => null }));
vi.mock("@/components/table-of-contents", () => ({ default: () => null }));

describe("BlogPostPage", () => {
  it("returns a real 404 for an unknown slug", async () => {
    await expect(
      BlogPostPage({
        params: Promise.resolve({ locale: "en", slug: "no-such-post" }),
      }),
    ).rejects.toThrow();
  });

  it("renders a known post with a back link and dated time element", async () => {
    const { container } = render(
      await BlogPostPage({
        params: Promise.resolve({
          locale: "es",
          slug: "ai-code-review-less-context",
        }),
      }),
    );
    expect(screen.getByRole("link", { name: "Back to blog" })).toHaveAttribute(
      "href",
      "/blog",
    );
    const time = container.querySelector("time");
    expect(time).toHaveAttribute("datetime", "2026-10-04");
    // Blog bodies stay English on localized routes.
    expect(container.querySelector("article")).toHaveAttribute("lang", "en");
    // Ending next step: keep reading another post.
    expect(screen.getByRole("link", { name: /LDX3/ })).toBeInTheDocument();
  });

  it("hides the English note and standfirst on the English post", async () => {
    render(
      await BlogPostPage({
        params: Promise.resolve({
          locale: "en",
          slug: "ai-code-review-less-context",
        }),
      }),
    );
    expect(screen.queryByText("Posts are written in English.")).toBeNull();
    expect(
      screen.queryByText(/highest-leverage change was subtraction/),
    ).toBeNull();
  });
});
