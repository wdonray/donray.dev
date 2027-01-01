import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing, isAppLocale, LOCALE_LANG } from "@/i18n/routing";
import { localeAlternates } from "@/i18n/metadata";
import {
  PageHeader,
  PageSectionHeading,
  PageShell,
} from "@/components/page-header";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "principles" });
  const tm = await getTranslations({ locale, namespace: "metadata" });
  const alternates = localeAlternates("/principles", locale);
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates,
    openGraph: {
      title: t("metaTitle"),
      description: t("metaDescription"),
      url: alternates.canonical,
      siteName: tm("siteName"),
      locale: LOCALE_LANG[locale],
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: tm("ogImageAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description: t("metaDescription"),
      images: ["/og-image.png"],
    },
  };
}

export default async function PrinciplesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("principles");
  const items = t.raw("items") as { title: string; body: string[] }[];

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("intro")}
      />
      <div className="mt-12 space-y-12">
        {items.map((principle, index) => (
          <section
            key={principle.title}
            aria-labelledby={`principle-${index + 1}-heading`}
            className="border-t border-border pt-10"
          >
            <PageSectionHeading
              id={`principle-${index + 1}-heading`}
              className="mb-5"
            >
              {principle.title}
            </PageSectionHeading>
            <div className="space-y-3">
              {principle.body.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-muted-foreground leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
        <section
          aria-labelledby="what-i-am-looking-for"
          className="border-t border-border pt-10"
        >
          <PageSectionHeading id="what-i-am-looking-for" className="mb-5">
            {t("lookingFor")}
          </PageSectionHeading>
          <p className="text-muted-foreground leading-relaxed">
            {t.rich("lookingForBody", {
              link: (chunks) => (
                <Link
                  href="mailto:donrayxwilliams@gmail.com"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </section>
      </div>
    </PageShell>
  );
}
