"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/report-error";

/**
 * Last-resort boundary for errors thrown during rendering. Next.js renders
 * this in place of the whole app (including the root layout), so it
 * defines its own html/body and keeps the styling self-contained with
 * inline styles. next-intl is unavailable here, so copy comes from a
 * small dictionary keyed by the locale prefix in the pathname.
 */
const COPY = {
  en: {
    title: "Something went wrong",
    body: "An unexpected error occurred. Reloading the page usually fixes it.",
    retry: "Try again",
    home: "Go to homepage",
    href: "/",
    lang: "en",
  },
  es: {
    title: "Algo salió mal",
    body: "Ocurrió un error inesperado. Recargar la página suele solucionarlo.",
    retry: "Intentar de nuevo",
    home: "Ir a la página principal",
    href: "/es",
    lang: "es",
  },
  zh: {
    title: "出现错误",
    body: "发生了意外错误。重新加载页面通常可以解决。",
    retry: "重试",
    home: "前往首页",
    href: "/zh",
    lang: "zh-Hans",
  },
  tl: {
    title: "May nangyaring mali",
    body: "May hindi inaasahang error. Karaniwang naaayos ito sa pag-reload ng pahina.",
    retry: "Subukan muli",
    home: "Pumunta sa homepage",
    href: "/tl",
    lang: "tl",
  },
} as const;

type LocaleKey = keyof typeof COPY;

function copyForPathname(pathname: string) {
  const first = pathname.split("/")[1];
  return COPY[(first in COPY ? first : "en") as LocaleKey];
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportError(error, { location: "GlobalError" });
  }, [error]);

  const copy = copyForPathname(
    typeof window === "undefined" ? "/" : window.location.pathname,
  );

  return (
    <html lang={copy.lang}>
      <body
        style={{
          margin: 0,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
          backgroundColor: "#f7f3e8",
          color: "#2b2620",
        }}
      >
        <style>{`
          .ge-action:focus-visible { outline: 3px solid #6b5d3f; outline-offset: 3px; }
          @media (prefers-color-scheme: dark) {
            body { background-color: #1c1917 !important; color: #f5f0e8 !important; }
            .ge-body { color: #c9c2b4 !important; }
          }
          @media (prefers-reduced-motion: reduce) {
            * { transition: none !important; animation: none !important; }
          }
        `}</style>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "6rem 1rem 4rem",
            boxSizing: "border-box",
          }}
        >
          <div style={{ width: "100%", maxWidth: "36rem" }}>
            <div
              aria-hidden="true"
              style={{
                height: "0.25rem",
                width: "2.5rem",
                borderRadius: "999px",
                backgroundColor: "#6b5d3f",
                marginBottom: "1rem",
              }}
            />
            <p
              style={{
                margin: "0 0 0.5rem",
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "1.25rem",
                fontWeight: 600,
              }}
            >
              donray.dev
            </p>
            <h1
              style={{
                margin: "0 0 0.75rem",
                fontSize: "1.875rem",
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
              }}
            >
              {copy.title}
            </h1>
            <p
              className="ge-body"
              style={{ margin: "0 0 2rem", color: "#5c554a", lineHeight: 1.6 }}
            >
              {copy.body}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <button
                type="button"
                onClick={() => reset()}
                className="ge-action"
                style={{
                  minHeight: "44px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "0.5rem",
                  border: "none",
                  backgroundColor: "#2b2620",
                  color: "#f7f3e8",
                  padding: "0 1.25rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {copy.retry}
              </button>
              <a
                href={copy.href}
                className="ge-action"
                style={{
                  minHeight: "44px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "0.5rem",
                  border: "1px solid #b8ae9c",
                  color: "inherit",
                  padding: "0 1.25rem",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                }}
              >
                {copy.home}
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
