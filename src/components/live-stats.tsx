"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Eye, UserPlus, Users } from "lucide-react";
import { reportError } from "@/lib/report-error";

interface LiveStatsData {
  pageViews: number;
  uniqueVisitors: number;
  /** All-time signup count. Absent when the source has no signup data. */
  signups?: number | null;
}

type State =
  | { status: "loading" }
  | { status: "ready"; stats: LiveStatsData }
  | { status: "unavailable" };

/**
 * Small live-stats section for project pages: all-time page views and
 * true unique visitors, fetched client-side from a same-origin JSON
 * endpoint (so no CORS or ad-blocker issues, and the page builds without
 * AWS credentials). Loading and unavailable states reserve the same space
 * as the loaded cards, so the page does not shift when stats arrive. When
 * the endpoint also returns a signup count, a third card shows it.
 */
export function LiveStats({
  endpoint,
  sourceName,
  sourceHref,
  external = false,
}: {
  /** Same-origin JSON endpoint returning { pageViews, uniqueVisitors, signups? }. */
  endpoint: string;
  /** e.g. "hidezerocards.org's" — possessive name used in the caption. */
  sourceName: string;
  /** Link to the site's public analytics dashboard, when one exists. */
  sourceHref?: string;
  /** Whether the dashboard link points off-site. */
  external?: boolean;
}) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveStatsData | null) => {
        if (cancelled) return;
        if (
          data &&
          typeof data.pageViews === "number" &&
          typeof data.uniqueVisitors === "number"
        ) {
          setState({ status: "ready", stats: data });
        } else {
          setState({ status: "unavailable" });
        }
      })
      .catch((error) => {
        reportError(error, { location: "LiveStats", extra: { endpoint } });
        if (!cancelled) setState({ status: "unavailable" });
      });
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  const t = useTranslations("liveStats");
  const tc = useTranslations("common");
  const locale = useLocale();

  if (state.status !== "ready") {
    return (
      <section
        aria-labelledby="live-stats-heading"
        aria-busy={state.status === "loading"}
      >
        <h2
          id="live-stats-heading"
          className="mb-5 font-display text-3xl leading-tight font-medium tracking-[-0.02em]"
        >
          {t("title")}
        </h2>
        <div className="flex min-h-24 items-center border-y border-border py-6 text-sm text-muted-foreground">
          <p role="status">
            {state.status === "loading" ? t("loading") : t("unavailable")}
          </p>
        </div>
      </section>
    );
  }

  const { pageViews, uniqueVisitors, signups } = state.stats;
  const showSignups = typeof signups === "number";

  return (
    <section aria-labelledby="live-stats-heading">
      <h2
        id="live-stats-heading"
        className="mb-5 font-display text-3xl leading-tight font-medium tracking-[-0.02em]"
      >
        {t("title")}
      </h2>
      <div
        className={`grid divide-x divide-border border-y border-border ${showSignups ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}
      >
        <div className="px-4 py-6 first:pl-0 sm:px-6 sm:first:pl-0">
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Eye className="size-4 text-khaki" aria-hidden="true" />
            {t("pageViews")}
          </p>
          <p className="mt-2 font-display text-4xl leading-none font-medium tracking-[-0.03em] tabular-nums">
            {pageViews.toLocaleString(locale)}
          </p>
        </div>
        <div className="px-4 py-6 first:pl-0 sm:px-6 sm:first:pl-0">
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Users className="size-4 text-khaki" aria-hidden="true" />
            {t("uniqueVisitors")}
          </p>
          <p className="mt-2 font-display text-4xl leading-none font-medium tracking-[-0.03em] tabular-nums">
            {uniqueVisitors.toLocaleString(locale)}
          </p>
        </div>
        {showSignups && (
          <div className="col-span-2 border-t border-border px-0 py-6 sm:col-span-1 sm:border-t-0 sm:px-6">
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <UserPlus className="size-4 text-khaki" aria-hidden="true" />
              {t("signups")}
            </p>
            <p className="mt-2 font-display text-4xl leading-none font-medium tracking-[-0.03em] tabular-nums">
              {signups.toLocaleString(locale)}
            </p>
          </div>
        )}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {sourceHref ? (
          t.rich("captionWithLink", {
            source: sourceName,
            link: (chunks) => (
              <a
                href={sourceHref}
                {...(external
                  ? {
                      target: "_blank",
                      rel: "noopener noreferrer",
                      "aria-label": `${chunks} ${tc("opensInNewTab")}`,
                    }
                  : {})}
                className="inline-flex min-h-11 items-center align-middle font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
              >
                {chunks}
              </a>
            ),
          })
        ) : (
          <>{t("caption", { source: sourceName })}</>
        )}
      </p>
    </section>
  );
}
