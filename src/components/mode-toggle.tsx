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
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="outline"
      className={cn("cursor-pointer", className)}
      size="icon"
      aria-label={
        resolvedTheme
          ? t(isDark ? "switchToLight" : "switchToDark")
          : t("label")
      }
      aria-pressed={resolvedTheme ? isDark : undefined}
      onClick={() => setTheme(isDark ? "light" : "dark")}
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
