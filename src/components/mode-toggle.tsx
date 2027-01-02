"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ModeToggle({ className }: { className?: string }) {
  const t = useTranslations("modeToggle");
  const { setTheme, resolvedTheme } = useTheme();

  // The server cannot know the visitor's theme, so it renders the generic
  // label with no aria-pressed. The first client render must match that
  // HTML exactly: if it rendered the resolved state label instead, React
  // hydration would keep the server aria-label in the DOM (attribute
  // mismatches are not patched) while believing the new label was applied,
  // leaving the button stuck on "Toggle theme" until the theme changed.
  // So the state label only appears after mount, once the effect below has
  // read the light/dark class next-themes' inline script put on <html>.
  // That class is also the fallback when resolvedTheme is unavailable, and
  // it keeps a system-dark visitor's first click switching to light
  // instead of re-selecting dark.
  const [documentIsDark, setDocumentIsDark] = React.useState<
    boolean | undefined
  >(undefined);

  React.useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDocumentIsDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const isDark =
    documentIsDark === undefined
      ? undefined
      : resolvedTheme
        ? resolvedTheme === "dark"
        : documentIsDark;

  return (
    <Button
      variant="outline"
      className={cn("cursor-pointer", className)}
      size="icon"
      aria-label={
        isDark === undefined
          ? t("label")
          : t(isDark ? "switchToLight" : "switchToDark")
      }
      aria-pressed={isDark}
      onClick={() => {
        const nextTheme = isDark ? "light" : "dark";
        setTheme(nextTheme);
        if (!resolvedTheme) {
          // setTheme normally applies the class and persists the choice.
          // While resolvedTheme is unavailable, apply both directly so the
          // toggle still works if the theme context is not resolving.
          const root = document.documentElement;
          root.classList.remove("light", "dark");
          root.classList.add(nextTheme);
          root.style.colorScheme = nextTheme;
          try {
            localStorage.setItem("theme", nextTheme);
          } catch {
            // Storage can be unavailable (private mode, blocked cookies);
            // the class change above still applies for this page view.
          }
        }
      }}
    >
      <Sun
        className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all motion-reduce:transition-none dark:-rotate-90 dark:scale-0"
        aria-hidden="true"
      />
      <Moon
        className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all motion-reduce:transition-none dark:rotate-0 dark:scale-100"
        aria-hidden="true"
      />
    </Button>
  );
}
