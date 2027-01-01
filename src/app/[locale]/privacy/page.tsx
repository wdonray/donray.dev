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

const CONTACT_EMAIL = "donrayxwilliams@gmail.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "privacy" });
  const tm = await getTranslations({ locale, namespace: "metadata" });
  const alternates = localeAlternates("/privacy", locale);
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

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("privacy");
  const sections = t.raw("sections") as { title: string; body: string[] }[];

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t.rich("intro", {
          date: t("effectiveDate"),
          email: CONTACT_EMAIL,
          link: (chunks) => (
            <Link
              href={`mailto:${CONTACT_EMAIL}`}
              className="underline underline-offset-4 hover:text-foreground"
            >
              {chunks}
            </Link>
          ),
        })}
      >
        <p className="text-sm text-muted-foreground">{t("languageNote")}</p>
      </PageHeader>
      <div className="mt-12 space-y-12">
        {sections.map((section, index) => (
          <section
            key={section.title}
            aria-labelledby={`privacy-${index + 1}-heading`}
            className="border-t border-border pt-10"
          >
            <PageSectionHeading
              id={`privacy-${index + 1}-heading`}
              className="mb-5"
            >
              {section.title}
            </PageSectionHeading>
            <div className="space-y-3">
              {section.body.map((paragraph, index) => (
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
      </div>
    </PageShell>
  );
}
