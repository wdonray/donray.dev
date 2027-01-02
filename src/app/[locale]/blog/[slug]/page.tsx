import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import {
  getPost,
  getPostContent,
  getMdxOptions,
  getHeadings,
  POSTS,
} from "@/lib/blog";
import { serializeJsonLd } from "@/lib/schema";
import TableOfContents from "@/components/table-of-contents";
import { createMdxComponents } from "@/components/mdx-components";
import { PageHeader, PageShell } from "@/components/page-header";
import ViewCount from "@/components/view-count";
import { routing, isAppLocale } from "@/i18n/routing";
import { englishAlternates } from "@/i18n/metadata";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    POSTS.map((p) => ({ locale, slug: p.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isAppLocale(locale)) return {};
  const post = getPost(slug);
  if (!post) return {};
  // Article bodies are English on every locale: English URL is canonical.
  const alternates = englishAlternates(`/blog/${post.slug}`);
  return {
    title: post.title,
    description: post.excerpt,
    alternates,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: alternates.canonical,
      siteName: "donray.dev",
      locale: "en",
      type: "article",
      publishedTime: post.date,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

function blogPostingJsonLd(post: NonNullable<ReturnType<typeof getPost>>) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: {
      "@type": "Person",
      name: "Donray Williams",
      url: "https://www.donray.dev",
    },
    url: `https://www.donray.dev/blog/${post.slug}`,
  };
}

function faqPageJsonLd(post: NonNullable<ReturnType<typeof getPost>>) {
  if (post.faq.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("blog");
  const activeLocale = await getLocale();
  const post = getPost(slug);
  if (!post) notFound();

  const mdxSource = getPostContent(slug);
  const mdxOptions = getMdxOptions();
  const headings = getHeadings(slug);
  const faqJsonLd = faqPageJsonLd(post);
  const postIndex = POSTS.findIndex((p) => p.slug === post.slug);
  const nextPost =
    POSTS.length > 1 ? POSTS[(postIndex + 1) % POSTS.length] : undefined;

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(blogPostingJsonLd(post)),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(faqJsonLd),
          }}
        />
      )}
      <Link
        href="/blog"
        className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
      >
        {t("backToBlog")}
      </Link>
      {locale !== "en" && (
        <p className="text-sm text-muted-foreground italic">
          {t("englishOnly")}
        </p>
      )}
      <div className="mt-8">
        <PageHeader eyebrow={t("eyebrow")} title={post.title} titleLang="en">
          <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <time dateTime={post.date}>
              {new Date(post.date + "T12:00:00").toLocaleDateString(
                activeLocale,
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                },
              )}
            </time>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {t("readingTime", { minutes: post.readingMinutes })}
            </span>
            <ViewCount path={`/blog/${slug}`} />
          </p>
        </PageHeader>
        <TableOfContents headings={headings} />
        <article lang="en" className="mt-4">
          <MDXRemote
            source={mdxSource}
            options={mdxOptions}
            components={createMdxComponents({
              scrollableTable: t("scrollableTable"),
              scrollableCode: t("scrollableCode"),
            })}
          />
        </article>
      </div>
      {nextPost && (
        <nav
          aria-label={t("keepReading")}
          className="mt-14 border-t border-border pt-6"
        >
          <p className="font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
            {t("keepReading")}
          </p>
          <Link
            href={`/blog/${nextPost.slug}`}
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-display text-2xl font-medium underline decoration-khaki/60 underline-offset-8 hover:decoration-khaki"
          >
            <span lang="en">{nextPost.title}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
          <p className="mt-2">
            <Link
              href="/#projects"
              className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
            >
              {t("viewProjects")}
            </Link>
          </p>
        </nav>
      )}
    </PageShell>
  );
}
