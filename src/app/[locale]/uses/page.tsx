import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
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
  const t = await getTranslations({ locale, namespace: "uses" });
  const tm = await getTranslations({ locale, namespace: "metadata" });
  const alternates = localeAlternates("/uses", locale);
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

export default async function UsesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("uses");
  const groups = t.raw("groups") as {
    title: string;
    items: { name: string; note: string }[];
  }[];

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("intro")}
      />
      <div className="mt-12 space-y-12">
        {groups.map((group, index) => (
          <section
            key={group.title}
            aria-labelledby={`uses-${index + 1}-heading`}
          >
            <PageSectionHeading
              id={`uses-${index + 1}-heading`}
              className="mb-5"
            >
              {group.title}
            </PageSectionHeading>
            <dl className="divide-y divide-border border-y border-border">
              {group.items.map((item) => (
                <div
                  key={item.name}
                  className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
                >
                  <dt className="font-semibold">{item.name}</dt>
                  <dd className="text-sm leading-6 text-muted-foreground">
                    {item.note}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
