"use client";

import type { ComponentType } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Coffee, Mail } from "lucide-react";
import { Github, Linkedin } from "./ui/brand-icons";
import { Button } from "./ui/button";

interface SocialLink {
  name: string;
  url: string;
  icon: ComponentType<{ className?: string }>;
  ariaLabelKey?: "buyMeACoffee";
}

const socialLinks: SocialLink[] = [
  {
    name: "Email",
    url: "mailto:donrayxwilliams@gmail.com",
    icon: Mail,
  },
  {
    name: "GitHub",
    url: "https://github.com/wdonray",
    icon: Github,
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/donrayxwilliams/",
    icon: Linkedin,
  },
  {
    name: "Buy me a coffee",
    url: "https://buymeacoffee.com/donrayxwils",
    icon: Coffee,
    ariaLabelKey: "buyMeACoffee",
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
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background" role="contentinfo">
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
            {footerNavKeys.map((key) => (
              <Link
                key={key}
                href={`/${key}`}
                className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {t(`nav.${key}`)}
              </Link>
            ))}
            <nav aria-label={t("socialLinks")}>
              <div className="flex items-center gap-4">
                {socialLinks.map((social) => (
                  <Button
                    key={social.name}
                    variant="outline"
                    size="icon"
                    className="cursor-pointer size-11"
                    asChild
                  >
                    <Link
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        social.ariaLabelKey
                          ? t(social.ariaLabelKey)
                          : t("visitProfile", { name: social.name })
                      }
                    >
                      <social.icon className="size-5" aria-hidden="true" />
                    </Link>
                  </Button>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
