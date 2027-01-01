import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader, PageShell } from "@/components/page-header";

/**
 * Branded, localized 404. Rendered inside the locale layout, so the
 * header, footer, and skip link stay available as escape routes.
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <PageShell>
      <PageHeader
        eyebrow="404"
        title={t("title")}
        description={t("description")}
      />
      <nav
        aria-label={t("title")}
        className="mt-8 flex flex-wrap gap-x-6 gap-y-2"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
        >
          {t("home")}
        </Link>
        <Link
          href="/#projects"
          className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
        >
          {t("projects")}
        </Link>
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
        >
          {t("blog")}
        </Link>
      </nav>
    </PageShell>
  );
}
