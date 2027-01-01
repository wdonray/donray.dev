"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
import { Github } from "@/components/ui/brand-icons";
import { SectionHeader } from "@/components/ui/section-header";
import Image from "next/image";
import { itemVariants } from "@/lib/animations";
import { PROJECTS } from "@/lib/projects";

export interface Project {
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  url?: string;
  /** Wayback Machine snapshot, used when the live site is gone. */
  archivedUrl?: string;
  github?: string;
  technologies: string[];
  image?: string;
  imageAlt?: string;
  note?: string;
  /** Omitted for active projects. */
  status?: "discontinued" | "maintenance";
}

export function ProjectCard({
  project,
  index,
  featured = false,
}: {
  project: Project;
  index: number;
  featured?: boolean;
}) {
  const t = useTranslations("home.projects");
  const tc = useTranslations("common");
  // Each action is an explicit visible link. No stretched invisible overlay:
  // a full-card link plus inner links creates redundant tab stops and
  // confusing screen-reader output.
  const primaryUrl = project.url ?? project.archivedUrl ?? project.github;
  const primaryKind = project.url
    ? "site"
    : project.archivedUrl
      ? "archived"
      : "github";
  const hasSecondaryGithub = Boolean(
    (project.url || project.archivedUrl) && project.github,
  );

  const actions = (
    <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={t("detailsLabel", { title: project.title })}
        className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
      >
        {t("details")}
      </Link>
      {primaryUrl && (
        <a
          href={primaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${primaryKind === "site" ? t("visitSite") : primaryKind === "archived" ? t("archivedSite") : t("viewOnGitHub")}: ${project.title} ${tc("opensInNewTab")}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          {primaryKind === "github" ? (
            <Github className="size-4" aria-hidden="true" />
          ) : (
            <ArrowUpRight className="size-4" aria-hidden="true" />
          )}
          {primaryKind === "site"
            ? t("visitSite")
            : primaryKind === "archived"
              ? t("archivedSite")
              : t("viewOnGitHub")}
        </a>
      )}
      {hasSecondaryGithub && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("viewOnGitHub")}: ${project.title} ${tc("opensInNewTab")}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <Github className="size-4" aria-hidden="true" />
          {t("viewOnGitHub")}
        </a>
      )}
    </div>
  );

  const copy = (
    <div
      className={
        featured ? "flex flex-col justify-center" : "flex flex-1 flex-col"
      }
    >
      <p className="font-mono text-xs font-medium tracking-[0.16em] text-khaki uppercase">
        {featured ? t("featured") : project.subtitle}
      </p>
      <h3
        className={`mt-3 font-display font-medium tracking-[-0.025em] text-balance ${
          featured ? "text-5xl sm:text-6xl" : "text-3xl"
        }`}
      >
        {project.title}
      </h3>
      {featured && project.subtitle && (
        <p className="mt-3 text-lg font-medium">{project.subtitle}</p>
      )}
      {project.status && (
        <p className="mt-3">
          <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 font-mono text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
            {project.status === "discontinued"
              ? t("discontinued")
              : t("maintenance")}
          </span>
        </p>
      )}
      <p
        className={`mt-4 leading-7 text-muted-foreground ${
          featured ? "max-w-xl text-lg leading-8" : ""
        }`}
      >
        {project.description}
      </p>
      <p className="mt-6 font-mono text-xs leading-6 tracking-wide text-muted-foreground">
        <span className="sr-only">
          {t("technologies", { title: project.title })}:{" "}
        </span>
        {project.technologies.join(" · ")}
      </p>
      {actions}
    </div>
  );

  return (
    <motion.article
      key={`project-${index}-${project.title
        .toLowerCase()
        .replace(/\s+/g, "-")}`}
      variants={itemVariants}
      className={
        featured
          ? "grid gap-10 lg:grid-cols-2 lg:gap-14"
          : "flex h-full flex-col border-t border-border pt-8"
      }
    >
      {featured ? (
        <>
          <div className="relative flex min-h-80 items-center justify-center overflow-hidden rounded-[2rem] bg-muted/70 px-10 py-14">
            <div
              className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:24px_24px]"
              aria-hidden="true"
            />
            <div
              className="absolute right-10 bottom-0 left-10 flex h-48 items-end gap-4 opacity-25 sm:right-16 sm:left-16"
              aria-hidden="true"
            >
              <span className="h-[52%] flex-1 rounded-t-3xl bg-[#4d7c0f]" />
              <span className="h-full flex-1 rounded-t-3xl bg-[#eab308]" />
              <span className="h-[68%] flex-1 rounded-t-3xl bg-[#0284c7]" />
            </div>
            {project.image && (
              <div className="relative h-44 w-44 sm:h-56 sm:w-56">
                <Image
                  src={project.image}
                  alt={project.imageAlt || project.title}
                  fill
                  className="object-contain"
                  quality={100}
                  sizes="(max-width: 640px) 176px, 224px"
                />
              </div>
            )}
          </div>
          {copy}
        </>
      ) : (
        <>
          {project.image ? (
            <div className="relative mb-8 h-20 w-20 overflow-hidden rounded-2xl bg-card">
              <Image
                src={project.image}
                alt={project.imageAlt || project.title}
                fill
                className="object-contain p-2"
                quality={100}
                sizes="80px"
              />
            </div>
          ) : (
            <div
              className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted font-display text-4xl font-medium"
              aria-hidden="true"
            >
              {project.title.charAt(0).toLowerCase()}.
            </div>
          )}
          {copy}
        </>
      )}
    </motion.article>
  );
}

export default function Projects() {
  const t = useTranslations("home.projects");
  const tp = useTranslations("projects");
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  // Display strings come from the locale catalog; structure from projects.ts.
  const projects: Project[] = PROJECTS.map((p) => ({
    slug: p.slug,
    title: tp(`${p.slug}.title`),
    subtitle: tp(`${p.slug}.subtitle`),
    description: tp(`${p.slug}.description`),
    url: p.url,
    archivedUrl: p.archivedUrl,
    github: p.github,
    technologies: p.stack,
    image: p.image,
    imageAlt: p.image ? tp(`${p.slug}.imageAlt`) : undefined,
    status: p.status,
  }));

  const activeProjects = projects.filter((project) => !project.status);
  const featuredProject = activeProjects.find(
    (project) => project.slug === "patternspell",
  );
  const remainingActiveProjects = activeProjects.filter(
    (project) => project !== featuredProject,
  );
  const pastProjects = projects.filter((project) => project.status);

  return (
    <section id="projects" aria-labelledby="projects-heading" ref={sectionRef}>
      <div className="space-y-12">
        <SectionHeader
          id="projects-heading"
          title={t("title")}
          eyebrow={t("eyebrow")}
          isInView={isInView}
        />
        <ul aria-label={t("active")} className="space-y-14">
          {featuredProject && (
            <li>
              <ProjectCard project={featuredProject} index={0} featured />
            </li>
          )}
          <li>
            <ul className="grid gap-x-12 gap-y-12 md:grid-cols-2">
              {remainingActiveProjects.map((project, index) => (
                <li key={project.slug} className="h-full">
                  <ProjectCard project={project} index={index + 1} />
                </li>
              ))}
            </ul>
          </li>
        </ul>
        {pastProjects.length > 0 && (
          <div className="space-y-8 pt-4">
            <h3 className="font-display text-3xl font-medium tracking-[-0.02em]">
              {t("past")}
            </h3>
            <ul
              className="grid gap-x-12 gap-y-12 md:grid-cols-2"
              aria-label={t("past")}
            >
              {pastProjects.map((project, index) => (
                <li key={project.slug} className="h-full">
                  <ProjectCard project={project} index={index} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
