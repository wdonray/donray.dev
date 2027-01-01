"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { motion } from "framer-motion";
import {
  Menu,
  Code2,
  Briefcase,
  Rocket,
  Mail,
  PenLine,
  Compass,
} from "lucide-react";
import { ModeToggle } from "./mode-toggle";
import LanguageSwitcher from "./language-switcher";
import { Github, Linkedin } from "./ui/brand-icons";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "./ui/button";

const contactLinks = [
  {
    name: "Email",
    url: "mailto:donrayxwilliams@gmail.com",
    icon: Mail,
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

// Order matches the homepage: Projects, Experience, Principles, Skills,
// then Blog.
const navLinkDefs = [
  { href: "/#projects", labelKey: "projects", icon: Rocket },
  { href: "/#experience", labelKey: "experience", icon: Briefcase },
  { href: "/principles", labelKey: "principles", icon: Compass },
  { href: "/#skills", labelKey: "skills", icon: Code2 },
  { href: "/blog", labelKey: "blog", icon: PenLine },
] as const;

/** Which nav item represents the current page, if any. Homepage section
 * anchors get no current state: scroll position is not tracked. */
function currentNavKey(pathname: string): string | null {
  if (pathname === "/principles") return "principles";
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "blog";
  if (pathname.startsWith("/projects/")) return "projects";
  return null;
}

export default function Header() {
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const currentKey = currentNavKey(pathname);
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const focusWithinRef = React.useRef(false);
  const lastY = React.useRef(0);

  const navLinks = navLinkDefs.map((link) => ({
    ...link,
    label: t(`nav.${link.labelKey}`),
  }));

  React.useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 0);

      // Below lg the header gets out of the way while reading: hide on
      // scroll down, reveal on scroll up. Desktop keeps a persistent bar.
      // Never hide while focus is inside the header or the menu is open,
      // so keyboard focus is never carried off-screen.
      const isMobile = window.matchMedia("(max-width: 1023px)").matches;
      if (!isMobile || menuOpen || focusWithinRef.current) {
        setHidden(false);
      } else if (y > 160 && y > lastY.current) {
        setHidden(true);
      } else if (y < lastY.current) {
        setHidden(false);
      }
      lastY.current = y;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [menuOpen]);

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className={`fixed top-0 left-0 right-0 z-50 border-b border-border pt-[env(safe-area-inset-top)] ${
        scrolled
          ? "bg-background/80 backdrop-blur-sm shadow-sm"
          : "bg-background"
      }`}
      role="banner"
      onFocus={() => {
        focusWithinRef.current = true;
        setHidden(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          focusWithinRef.current = false;
        }
      }}
    >
      <div className="px-6 lg:px-8 h-16 flex items-center justify-between max-w-7xl mx-auto">
        <Link
          href="/#hero"
          className="flex min-h-11 cursor-pointer items-center gap-2 font-display text-2xl font-semibold tracking-[-0.02em] transition-colors hover:text-khaki"
          aria-label={t("homeLabel")}
        >
          donray.dev
          <span className="size-2 rounded-full bg-khaki" aria-hidden="true" />
        </Link>

        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label={t("mainNav")}
          id="main-nav"
        >
          {navLinks.map((link) => {
            const isCurrent = link.labelKey === currentKey;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm transition-colors hover:bg-accent hover:text-khaki ${
                  isCurrent
                    ? "font-semibold text-khaki underline decoration-khaki decoration-2 underline-offset-8"
                    : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="mx-2 h-5 w-px bg-border" aria-hidden="true" />

          <div className="flex items-center gap-1">
            {contactLinks.map((social) => (
              <Button
                key={social.name}
                variant="ghost"
                size="icon"
                className="cursor-pointer hover:text-khaki size-11"
                asChild
              >
                <a
                  href={social.url}
                  target={social.external ? "_blank" : undefined}
                  rel={social.external ? "noopener noreferrer" : undefined}
                  aria-label={
                    social.external
                      ? `${t("visitProfile", { name: social.name })} ${tc("opensInNewTab")}`
                      : t("contactVia", { name: social.name.toLowerCase() })
                  }
                >
                  <social.icon className="size-5" aria-hidden="true" />
                </a>
              </Button>
            ))}
          </div>

          <LanguageSwitcher />
          <ModeToggle className="size-11" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden" id="mobile-menu">
          <LanguageSwitcher />
          <ModeToggle className="size-11" />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="size-11"
                aria-label={t("openMenu")}
                aria-expanded={menuOpen}
              >
                <Menu className="size-5 cursor-pointer" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              closeLabel={t("closeMenu")}
              side="bottom"
              className="w-full h-[80vh] pb-[calc(1rem+env(safe-area-inset-bottom))]"
            >
              <SheetHeader>
                <SheetTitle>donray.dev</SheetTitle>
              </SheetHeader>
              <nav
                className="flex flex-col gap-2 mt-6 px-4"
                aria-label={t("mobileNav")}
              >
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isCurrent = link.labelKey === currentKey;
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`flex min-h-11 items-center gap-3 py-2 font-display text-3xl font-medium tracking-[-0.02em] transition-colors hover:text-khaki ${
                          isCurrent
                            ? "text-khaki underline decoration-khaki decoration-2 underline-offset-8"
                            : ""
                        }`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                        {link.label}
                      </Link>
                    </SheetClose>
                  );
                })}

                <div
                  className="my-2 h-px w-full bg-border"
                  aria-hidden="true"
                />

                <div className="flex items-center gap-3">
                  {contactLinks.map((social) => (
                    <Button
                      key={social.name}
                      variant="outline"
                      size="icon"
                      className="cursor-pointer size-11"
                      asChild
                    >
                      <a
                        href={social.url}
                        target={social.external ? "_blank" : undefined}
                        rel={
                          social.external ? "noopener noreferrer" : undefined
                        }
                        aria-label={
                          social.external
                            ? `${t("visitProfile", { name: social.name })} ${tc("opensInNewTab")}`
                            : t("contactVia", {
                                name: social.name.toLowerCase(),
                              })
                        }
                      >
                        <social.icon className="size-5" aria-hidden="true" />
                      </a>
                    </Button>
                  ))}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
