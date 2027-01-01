import { getTranslations } from "next-intl/server";
import type { BlogHeading } from "@/lib/blog";

/** Table of contents for a blog post, generated from its h2/h3 headings. */
export default async function TableOfContents({
  headings,
}: {
  headings: BlogHeading[];
}) {
  if (headings.length === 0) return null;

  const t = await getTranslations("tableOfContents");

  return (
    <nav aria-label={t("title")} className="mt-10 border-y border-border py-5">
      <p className="font-mono text-xs font-medium tracking-[0.16em] text-khaki uppercase">
        {t("title")}
      </p>
      <ul className="mt-2">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
            <a
              href={`#${h.id}`}
              className="flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
