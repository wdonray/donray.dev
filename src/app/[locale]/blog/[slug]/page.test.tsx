import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BlogPostPage, { generateMetadata, generateStaticParams } from "./page";

// MDX rendering and view counts are covered elsewhere; stub them so the
// page shell (back link, date, lang) renders synchronously.
vi.mock("next-mdx-remote/rsc", () => ({
  MDXRemote: () => <div>Post body</div>,
}));
vi.mock("@/components/view-count", () => ({ default: () => null }));
vi.mock("@/components/table-of-contents", () => ({ default: () => null }));

// Lets one test shrink the blog to a single post (no keep-reading nav).
let mockSinglePost = false;
vi.mock("@/lib/blog", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/blog")>();
  return {
    ...actual,
    get POSTS() {
      return mockSinglePost
        ? actual.POSTS.filter((p) => p.slug === "ai-code-review-less-context")
        : actual.POSTS;
    },
  };
});

describe("blog static params and metadata", () => {
  it("prerenders every post in every locale", () => {
    const params = generateStaticParams();
    expect(params.length).toBeGreaterThan(0);
    expect(params.length % 4).toBe(0);
    expect(params).toContainEqual({
      locale: "zh",
      slug: "ai-code-review-less-context",
    });
  });

  it("returns empty metadata for an unknown locale or post", async () => {
    await expect(
      generateMetadata({
        params: Promise.resolve({
          locale: "fr",
          slug: "ai-code-review-less-context",
        }),
      }),
    ).resolves.toEqual({});
    await expect(
      generateMetadata({
        params: Promise.resolve({ locale: "en", slug: "no-such-post" }),
      }),
    ).resolves.toEqual({});
  });

  it("keeps the English URL canonical on localized routes", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({
        locale: "es",
        slug: "ai-code-review-less-context",
      }),
    });
    expect(metadata.alternates?.canonical).toBe(
      "/blog/ai-code-review-less-context",
    );
    expect(metadata.openGraph).toMatchObject({
      locale: "en",
      type: "article",
      publishedTime: "2026-10-04",
    });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });
});

describe("BlogPostPage", () => {
  it("returns a real 404 for an unknown locale", async () => {
    await expect(
      BlogPostPage({
        params: Promise.resolve({
          locale: "fr",
          slug: "ai-code-review-less-context",
        }),
      }),
    ).rejects.toThrow();
  });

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

  it("emits FAQ structured data for a post with frontmatter FAQs", async () => {
    const { container } = render(
      await BlogPostPage({
        params: Promise.resolve({ locale: "en", slug: "ldx3-new-manager" }),
      }),
    );
    const scripts = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]'),
    ).map((script) => JSON.parse(script.textContent ?? "{}"));
    const faq = scripts.find((entry) => entry["@type"] === "FAQPage");
    expect(faq).toBeDefined();
    expect(faq.mainEntity[0].name).toBe(
      "Is AI going to replace engineering managers?",
    );
    expect(faq.mainEntity[0].acceptedAnswer.text).toContain("leadership");
  });

  it("omits keep-reading when the blog has a single post", async () => {
    mockSinglePost = true;
    try {
      render(
        await BlogPostPage({
          params: Promise.resolve({
            locale: "en",
            slug: "ai-code-review-less-context",
          }),
        }),
      );
      expect(
        screen.queryByRole("navigation", { name: "Keep reading" }),
      ).toBeNull();
    } finally {
      mockSinglePost = false;
    }
  });
});
