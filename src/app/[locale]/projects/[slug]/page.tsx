import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Github } from "@/components/ui/brand-icons";
import { Badge } from "@/components/ui/badge";
import { getProject, PROJECTS } from "@/lib/projects";
import { getFaqJsonLd, serializeJsonLd } from "@/lib/schema";
import { LiveStats } from "@/components/live-stats";
import {
  PageHeader,
  PageSectionHeading,
  PageShell,
} from "@/components/page-header";
import { routing, isAppLocale, LOCALE_LANG } from "@/i18n/routing";
import { localeAlternates } from "@/i18n/metadata";

interface PageParams {
  locale: string;
  slug: string;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROJECTS.map((p) => ({ locale, slug: p.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isAppLocale(locale)) return {};
  const project = getProject(slug);
  if (!project) return {};
  const t = await getTranslations({ locale, namespace: "projects" });
  const title = t(`${slug}.title`);
  const description = t(`${slug}.description`);
  const url = `/projects/${project.slug}`;
  const alternates = localeAlternates(url, locale);
  const ogImage = project.screenshot ?? project.image;
  const imageAlt =
    (project.screenshot
      ? t(`${slug}.screenshotAlt`)
      : project.image
        ? t(`${slug}.imageAlt`)
        : undefined) || title;
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description: t(`${slug}.subtitle`),
      url: alternates.canonical,
      siteName: "donray.dev",
      locale: LOCALE_LANG[locale],
      type: "article",
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                alt: imageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: t(`${slug}.subtitle`),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("projects");
  const tc = await getTranslations("projectPage");
  const tCommon = await getTranslations("common");

  // Next follows the homepage display order, wrapping at the end.
  const displayOrder = [
    "patternspell",
    "hide-zero-cards",
    "donray-dev",
    "pico-domains",
    "cyclei",
  ];
  const nextSlug =
    displayOrder[(displayOrder.indexOf(slug) + 1) % displayOrder.length];
  const nextTitle = t(`${nextSlug}.title`);

  const title = t(`${slug}.title`);
  const details = t.raw(`${slug}.details`) as string[];
  const features = t.raw(`${slug}.features`) as string[] | undefined;
  const faq = t.raw(`${slug}.faq`) as
    | { question: string; answer: string }[]
    | undefined;

  return (
    <PageShell>
      <Link
        href="/#projects"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {tc("backToProjects")}
      </Link>
      <article className="space-y-8">
        <div className="flex items-start gap-6">
          <div className="min-w-0 flex-1">
            <PageHeader
              eyebrow={`${tc("project")} · ${t(`${slug}.role`)}`}
              title={title}
              description={t(`${slug}.subtitle`)}
            >
              <p>
                {project.status === "discontinued" && (
                  <Badge variant="outline">{tc("discontinued")}</Badge>
                )}
                {project.status === "maintenance" && (
                  <Badge variant="outline">{tc("maintenance")}</Badge>
                )}
                {!project.status && (
                  <Badge variant="outline">{tc("live")}</Badge>
                )}
              </p>
              <ul
                className="flex flex-wrap gap-2"
                aria-label={tc("technologies", { title })}
              >
                {project.stack.map((tech) => (
                  <li key={tech}>
                    <Badge variant="secondary">{tech}</Badge>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-4 pt-2">
                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${tc("visitLiveSite")}: ${title} ${tCommon("opensInNewTab")}`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {tc("visitLiveSite")}
                  </a>
                )}
                {project.archivedUrl && (
                  <a
                    href={project.archivedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${tc("viewArchivedSite")}: ${title} ${tCommon("opensInNewTab")}`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    {tc("viewArchivedSite")}
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${tc("viewOnGitHub")}: ${title} ${tCommon("opensInNewTab")}`}
                    className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
                  >
                    <Github className="size-4" aria-hidden="true" />
                    {tc("viewOnGitHub")}
                  </a>
                )}
              </div>
            </PageHeader>
          </div>
          {project.image ? (
            <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-card sm:size-32">
              <Image
                src={project.image}
                alt={t(`${slug}.imageAlt`) || title}
                fill
                className="object-contain p-4"
                sizes="(max-width: 640px) 96px, 128px"
              />
            </div>
          ) : (
            <div
              className="flex size-24 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted font-display text-5xl font-medium text-khaki sm:size-32"
              aria-hidden="true"
            >
              {title.charAt(0).toLowerCase()}.
            </div>
          )}
        </div>

        {project.screenshot && (
          <figure className="overflow-hidden rounded-xl border border-border">
            <Image
              src={project.screenshot}
              alt={t(`${slug}.screenshotAlt`) || tc("screenshotAlt", { title })}
              width={1600}
              height={973}
              className="w-full"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </figure>
        )}

        <div className="space-y-4">
          {details.map((paragraph, i) => (
            <p key={i} className="text-muted-foreground leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>

        {features && features.length > 0 && (
          <section aria-labelledby="features-heading">
            <PageSectionHeading id="features-heading" className="mb-5">
              {tc("features")}
            </PageSectionHeading>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground leading-relaxed">
              {features.map((feature, i) => (
                <li key={i}>{feature}</li>
              ))}
            </ul>
          </section>
        )}

        {slug === "hide-zero-cards" && (
          <LiveStats
            endpoint="/api/hzc-stats"
            sourceName="hidezerocards.org"
            sourceHref="https://hidezerocards.org/analytics"
            external
          />
        )}
        {slug === "patternspell" && (
          <LiveStats endpoint="/api/ps-stats" sourceName="patternspell.org" />
        )}
        {slug === "donray-dev" && (
          <LiveStats
            endpoint="/api/site-stats"
            sourceName="donray.dev"
            sourceHref="/analytics"
          />
        )}

        {faq && faq.length > 0 && (
          <section aria-labelledby="faq-heading">
            <PageSectionHeading id="faq-heading" className="mb-5">
              {tc("faq")}
            </PageSectionHeading>
            <div className="space-y-6">
              {faq.map((item, i) => (
                <div key={i}>
                  <h3 className="font-semibold">{item.question}</h3>
                  <p className="text-muted-foreground leading-relaxed mt-1">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: serializeJsonLd(getFaqJsonLd(faq)),
              }}
            />
          </section>
        )}
      </article>
      <nav
        aria-label={tc("projectNav")}
        className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
      >
        <Link
          href="/#projects"
          className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {tc("backToProjects")}
        </Link>
        <Link
          href={`/projects/${nextSlug}`}
          aria-label={`${tc("nextProject")}: ${nextTitle}`}
          className="inline-flex min-h-11 items-center gap-2 text-right font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
        >
          <span>
            <span className="block font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">
              {tc("nextProject")}
            </span>
            {nextTitle}
          </span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </nav>
    </PageShell>
  );
}
