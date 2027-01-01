import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ProjectPage, { generateMetadata, generateStaticParams } from "./page";

vi.mock("@/components/live-stats", () => ({
  LiveStats: () => null,
}));

// No current project is in maintenance mode or archived-only, and every
// project has alt text. These flags exercise those supported page states.
let mockMaintenanceVariant = false;
vi.mock("@/lib/projects", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/projects")>();
  return {
    ...actual,
    getProject: (slug: string) => {
      const project = actual.getProject(slug);
      if (mockMaintenanceVariant && project) {
        return {
          ...project,
          status: "maintenance" as const,
          archivedUrl:
            "https://web.archive.org/web/2026/https://patternspell.org/",
        };
      }
      return project;
    },
  };
});

let mockEmptyAlt = false;
vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  const enMessages = (await import("../../../../../messages/en.json")).default;
  return {
    getTranslations: (
      arg?: string | { locale: string; namespace?: string },
    ) => {
      const namespace = typeof arg === "string" ? arg : arg?.namespace;
      const base = createTranslator({
        locale: "en",
        messages: enMessages,
        namespace: namespace as never,
      }) as unknown as ((key: string, values?: never) => string) & {
        raw: (key: string) => unknown;
        rich: (key: string, values?: never) => unknown;
        has: (key: string) => boolean;
      };
      const t = Object.assign(
        (key: string, values?: never) =>
          mockEmptyAlt &&
          namespace === "projects" &&
          /(imageAlt|screenshotAlt)$/.test(key)
            ? ""
            : base(key, values),
        {
          raw: (key: string) => base.raw(key),
          rich: (key: string, values?: never) => base.rich(key, values),
          has: (key: string) => base.has(key),
        },
      );
      return Promise.resolve(t);
    },
    getLocale: () => Promise.resolve("en"),
    setRequestLocale: () => undefined,
    getMessages: () => Promise.resolve(enMessages),
  };
});

describe("project static params and metadata", () => {
  it("prerenders every project in every locale", () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(20);
    expect(params).toContainEqual({ locale: "en", slug: "patternspell" });
    expect(params).toContainEqual({ locale: "tl", slug: "cyclei" });
  });

  it("returns empty metadata for an unknown locale or project", async () => {
    await expect(
      generateMetadata({
        params: Promise.resolve({ locale: "fr", slug: "patternspell" }),
      }),
    ).resolves.toEqual({});
    await expect(
      generateMetadata({
        params: Promise.resolve({ locale: "en", slug: "no-such-project" }),
      }),
    ).resolves.toEqual({});
  });

  it("uses the screenshot and its alt text for social cards when present", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "es", slug: "pico-domains" }),
    });
    expect(metadata.title).toBe("pico.domains");
    expect(metadata.alternates?.canonical).toBe("/es/projects/pico-domains");
    expect(metadata.openGraph).toMatchObject({
      locale: "es",
      images: [
        {
          url: "/pico-domains-screenshot.png",
          alt: expect.stringContaining("pico.domains search interface"),
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      images: ["/pico-domains-screenshot.png"],
    });
  });

  it("falls back to the project image when there is no screenshot", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "patternspell" }),
    });
    expect(metadata.openGraph).toMatchObject({
      images: [
        {
          url: "/patternspell.png",
          alt: expect.stringContaining("PatternSpell logo"),
        },
      ],
    });
  });

  it("omits social images for a project with no artwork", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "donray-dev" }),
    });
    expect(metadata.title).toBe("donray.dev");
    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
  });
});

describe("ProjectPage navigation", () => {
  it("offers back to projects and the next project in homepage order", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "patternspell" }),
      }),
    );
    const backLinks = screen.getAllByRole("link", {
      name: "Back to projects",
    });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of backLinks) {
      expect(link).toHaveAttribute("href", "/#projects");
    }
    expect(
      screen.getByRole("link", { name: "Next project: Hide Zero Cards" }),
    ).toHaveAttribute("href", "/projects/hide-zero-cards");
    expect(
      screen.getByRole("navigation", { name: "Project navigation" }),
    ).toBeInTheDocument();
  });

  it("wraps from the last project back to the first", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "cyclei" }),
      }),
    );
    expect(
      screen.getByRole("link", { name: "Next project: PatternSpell" }),
    ).toHaveAttribute("href", "/projects/patternspell");
    expect(screen.getByText("Discontinued")).toBeInTheDocument();
  });

  it("returns a real 404 for an unknown locale or project", async () => {
    await expect(
      ProjectPage({
        params: Promise.resolve({ locale: "fr", slug: "patternspell" }),
      }),
    ).rejects.toThrow();
    await expect(
      ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "no-such-project" }),
      }),
    ).rejects.toThrow();
  });

  it("renders Hide Zero Cards with its live-stats slot", async () => {
    render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "hide-zero-cards" }),
      }),
    );
    expect(
      screen.getByRole("link", { name: "Next project: donray.dev" }),
    ).toHaveAttribute("href", "/projects/donray-dev");
    expect(screen.getByText("Live")).toBeInTheDocument();
  });

  it("renders donray.dev with the initial-letter fallback instead of artwork", async () => {
    const { container } = render(
      await ProjectPage({
        params: Promise.resolve({ locale: "en", slug: "donray-dev" }),
      }),
    );
    expect(
      screen.getByRole("link", { name: "Next project: pico.domains" }),
    ).toHaveAttribute("href", "/projects/pico-domains");
    expect(screen.getByText("d.")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });

  it("shows the maintenance badge and archived-site link for a maintenance project", async () => {
    mockMaintenanceVariant = true;
    try {
      render(
        await ProjectPage({
          params: Promise.resolve({ locale: "en", slug: "patternspell" }),
        }),
      );
      expect(screen.getByText("Maintenance mode")).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: /View archived site/ }),
      ).toHaveAttribute(
        "href",
        "https://web.archive.org/web/2026/https://patternspell.org/",
      );
    } finally {
      mockMaintenanceVariant = false;
    }
  });

  it("falls back to the title for image alt text when translations are empty", async () => {
    mockEmptyAlt = true;
    try {
      render(
        await ProjectPage({
          params: Promise.resolve({ locale: "en", slug: "cyclei" }),
        }),
      );
      expect(screen.getByAltText("Cyclei")).toBeInTheDocument();
      expect(screen.getByAltText("Cyclei screenshot")).toBeInTheDocument();
    } finally {
      mockEmptyAlt = false;
    }
  });
});
