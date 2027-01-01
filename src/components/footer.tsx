"use client";

import type { ComponentType } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Coffee, Mail } from "lucide-react";
import { Github, Linkedin } from "./ui/brand-icons";
import { Button } from "./ui/button";

interface SocialLink {
  name: string;
  url: string;
  icon: ComponentType<{ className?: string }>;
  ariaLabelKey?: "contactViaEmail";
  external: boolean;
}

const socialLinks: SocialLink[] = [
  {
    name: "Email",
    url: "mailto:donrayxwilliams@gmail.com",
    icon: Mail,
    ariaLabelKey: "contactViaEmail",
    external: false,
  },
  {
    name: "GitHub",
    url: "https://github.com/wdonray",
    icon: Github,
    external: true,
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/donrayxwilliams/",
    icon: Linkedin,
    external: true,
  },
];

const footerNavKeys = [
  "principles",
  "analytics",
  "version",
  "privacy",
  "terms",
] as const;

export default function Footer() {
  const t = useTranslations("footer");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const year = new Date().getFullYear();

  return (
    <footer
      data-print="hide"
      className="border-t border-border bg-background"
      role="contentinfo"
    >
      <div className="mx-auto w-full max-w-7xl px-6 py-10 lg:px-10">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="font-display text-3xl font-medium tracking-[-0.02em]">
            donray.dev
          </p>
          <p className="flex items-center gap-3 text-sm leading-none text-muted-foreground">
            <span
              className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-khaki"
              aria-hidden="true"
            />
            {t("pathQuote")}
          </p>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 md:flex-row">
          <div className="text-sm text-muted-foreground">
            {t("copyright", { year })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 md:gap-4">
            <nav
              aria-label={t("footerNav")}
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
            >
              {footerNavKeys.map((key) => {
                const isCurrent = pathname === `/${key}`;
                return (
                  <Link
                    key={key}
                    href={`/${key}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm transition-colors hover:text-foreground ${
                      isCurrent
                        ? "font-semibold text-foreground underline decoration-khaki decoration-2 underline-offset-8"
                        : "text-muted-foreground"
                    }`}
                  >
                    {t(`nav.${key}`)}
                  </Link>
                );
              })}
            </nav>
            <nav aria-label={t("socialLinks")}>
              <div className="flex items-center gap-4">
                {socialLinks.map((social) => (
                  <Button
                    key={social.name}
                    variant="outline"
                    size="icon"
                    className="cursor-pointer"
                    asChild
                  >
                    <Link
                      href={social.url}
                      target={social.external ? "_blank" : undefined}
                      rel={social.external ? "noopener noreferrer" : undefined}
                      aria-label={
                        social.external
                          ? `${social.ariaLabelKey ? t(social.ariaLabelKey) : t("visitProfile", { name: social.name })} ${tc("opensInNewTab")}`
                          : t("contactViaEmail")
                      }
                    >
                      <social.icon className="size-5" aria-hidden="true" />
                    </Link>
                  </Button>
                ))}
              </div>
            </nav>
            {/* Coffee is a labeled link, not a mystery icon among the
                social profiles: the visible text says what it is and
                the accessible name starts with that same text. */}
            <Button variant="outline" className="cursor-pointer" asChild>
              <Link
                href="https://buymeacoffee.com/donrayxwils"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("buyMeACoffee")} ${tc("opensInNewTab")}`}
              >
                <Coffee className="size-4" aria-hidden="true" />
                {t("buyMeACoffee")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
