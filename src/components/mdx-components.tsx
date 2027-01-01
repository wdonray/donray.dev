import type { MDXComponents } from "mdx/types";

export interface MdxLabels {
  scrollableTable: string;
  scrollableCode: string;
}

/**
 * Styled wrappers for MDX elements. Keeps blog typography consistent
 * with the rest of the site without per-post classNames. Wide tables
 * and code blocks scroll inside focusable, labelled regions so
 * keyboard users can reach the overflow (WCAG 2.1.1).
 */
export function createMdxComponents(labels: MdxLabels): MDXComponents {
  return {
    h2: ({ children, id }) => (
      <h2
        id={id}
        className="mt-10 scroll-mt-24 font-display text-3xl leading-tight font-medium tracking-[-0.02em] text-balance"
      >
        {children}
      </h2>
    ),
    h3: ({ children, id }) => (
      <h3
        id={id}
        className="mt-8 scroll-mt-24 font-display text-2xl leading-tight font-medium tracking-[-0.02em] text-balance"
      >
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="mt-5 leading-relaxed text-foreground/90">{children}</p>
    ),
    a: ({ children, href }) => (
      <a
        href={href}
        className="text-foreground underline decoration-khaki decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
      >
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="mt-5 list-disc space-y-2 pl-6 text-foreground/90">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mt-5 list-decimal space-y-2 pl-6 text-foreground/90">
        {children}
      </ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="mt-5 border-l-2 border-khaki pl-4 text-foreground/80 italic">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div
        role="region"
        aria-label={labels.scrollableTable}
        tabIndex={0}
        className="mt-6 overflow-x-auto border-y border-border"
      >
        <table className="w-full text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-muted/50">{children}</thead>,
    th: ({ children }) => (
      <th
        scope="col"
        className="border-b border-border px-4 py-2.5 text-left font-semibold"
      >
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="border-b border-border/50 px-4 py-2.5 text-foreground/90">
        {children}
      </td>
    ),
    tr: ({ children }) => <tr>{children}</tr>,
    pre: ({ children, ...props }) => (
      <pre
        {...props}
        role="region"
        aria-label={labels.scrollableCode}
        tabIndex={0}
        className="mt-6 overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-sm [&>code]:bg-transparent [&>code]:p-0"
      >
        {children}
      </pre>
    ),
    code: ({ children, ...props }) => (
      <code
        {...props}
        className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm"
      >
        {children}
      </code>
    ),
  };
}
