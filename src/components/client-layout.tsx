"use client";

import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/components/header";
import Footer from "@/components/footer";
import AnalyticsTracker from "@/components/analytics-tracker";
import ErrorToaster from "@/components/error-toaster";
import VersionReloadToast from "@/components/version-reload-toast";
import { useTranslations } from "next-intl";

/**
 * Client-side shell rendered inside the server root layout.
 * Kept separate because the root layout must stay a server component
 * to export Next.js metadata.
 */
export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations("common");
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <div>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:font-medium focus:text-primary-foreground"
        >
          {t("skipToMain")}
        </a>
        <Header />
        <main id="main-content" tabIndex={-1} className="w-full">
          {children}
        </main>
        <Footer />
        <AnalyticsTracker />
        <VersionReloadToast />
        <ErrorToaster />
      </div>
    </ThemeProvider>
  );
}
