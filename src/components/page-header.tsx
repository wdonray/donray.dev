import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The one secondary-page container system. Every non-homepage page uses
 * PageShell so container edges, top offset below the fixed header, and
 * bottom rhythm cannot drift page by page. `wide` is only for pages with
 * genuinely wide content (analytics tables and charts); everything else
 * is the narrow reading column.
 */
export function PageShell({
  children,
  width = "narrow",
  className,
}: {
  children: ReactNode;
  width?: "narrow" | "wide";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-6 pt-24 pb-16 lg:px-8",
        width === "wide" ? "max-w-4xl" : "max-w-3xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The one secondary-page header, aligned to the homepage editorial
 * language: mono khaki eyebrow with dot and hairline, display serif
 * title, quiet description. No accent bar, no card, no animation, so
 * the heading is visible in print, without JavaScript, and in
 * full-page screenshots before any scroll.
 */
export function PageHeader({
  eyebrow,
  title,
  titleLang,
  description,
  children,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  titleLang?: string;
  description?: ReactNode;
  /** Extra meta below the description (status line, badges, actions). */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("space-y-4", className)}>
      {eyebrow && (
        <p className="flex items-center gap-4">
          <span
            className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-khaki"
            aria-hidden="true"
          />
          <span className="font-mono text-xs leading-none font-medium tracking-[0.18em] text-khaki uppercase">
            {eyebrow}
          </span>
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
        </p>
      )}
      <h1
        lang={titleLang}
        className="font-display text-4xl leading-[1.05] font-medium tracking-[-0.025em] text-balance sm:text-5xl"
      >
        {title}
      </h1>
      {description && (
        <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
          {description}
        </p>
      )}
      {children}
    </header>
  );
}

/**
 * Section heading inside a secondary page: display serif, hairline
 * above, matching the homepage section rhythm at reading-column scale.
 */
export function PageSectionHeading({
  id,
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      id={id}
      className={cn(
        "font-display text-2xl leading-tight font-medium tracking-[-0.02em] text-balance sm:text-3xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}
