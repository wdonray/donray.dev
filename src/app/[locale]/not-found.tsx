import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/**
 * Branded, localized 404. Rendered inside the locale layout, so the
 * header, footer, and skip link stay available as escape routes.
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="mx-auto max-w-3xl px-6 pt-24 pb-16 lg:px-8">
      <div className="space-y-2">
        <div className="h-1 w-10 rounded-full bg-primary" aria-hidden="true" />
        <p className="font-mono text-xs font-medium tracking-[0.16em] text-khaki uppercase">
          404
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>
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
    </div>
  );
}
