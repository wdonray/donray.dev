"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { reportError } from "@/lib/report-error";
import {
  POLL_INTERVAL_MS,
  compareVersions,
  fetchReleases,
  formatCheckedAgo,
  formatDate,
  timeAgo,
  type Release,
} from "@/lib/version";

/** How often the relative timestamps ("3h ago") re-render. */
const TICK_INTERVAL_MS = 15_000;

export default function VersionInfo({
  currentVersion,
  initialReleases,
}: {
  currentVersion: string;
  initialReleases: Release[];
}) {
  const t = useTranslations("version");
  const locale = useLocale();
  const [releases, setReleases] = useState<Release[]>(initialReleases);
  const [lastChecked, setLastChecked] = useState<number>(() => Date.now());
  const [now, setNow] = useState<number>(() => Date.now());
  const [unreachable, setUnreachable] = useState(initialReleases.length === 0);
  const [checking, setChecking] = useState(false);
  const pollRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    let cancelled = false;
    // A failed release fetch is a calm inline state, never an error
    // toast: the page still shows the current build and last known
    // releases, and the reader can retry in place.
    const poll = async () => {
      try {
        const next = await fetchReleases();
        if (cancelled) return;
        setReleases(next);
        setLastChecked(Date.now());
        setUnreachable(false);
      } catch (error) {
        reportError(error, { location: "VersionInfo.poll" });
        if (!cancelled) setUnreachable(true);
      }
    };
    pollRef.current = poll;
    // Always re-check from the browser on mount: an independent network with
    // its own rate-limit quota, and fresher than the server cache.
    void poll();
    const id = setInterval(() => void poll(), POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      pollRef.current = null;
      clearInterval(id);
    };
  }, []);

  const retry = async () => {
    setChecking(true);
    try {
      await pollRef.current?.();
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    /* v8 ignore next 2: trivial timing-dependent tick callback */
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, TICK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const checkedAgo = formatCheckedAgo(lastChecked, now, locale);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <span className="relative flex size-2" aria-hidden="true">
              {unreachable ? (
                <span className="relative inline-flex size-2 rounded-full bg-muted-foreground" />
              ) : (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </>
              )}
            </span>
            <span>
              {unreachable
                ? t("offline")
                : `${t("live")} · ${t("updated", { ago: checkedAgo })}`}
            </span>
          </p>
          {unreachable && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={checking}
              aria-busy={checking}
              onClick={() => void retry()}
            >
              {t("retry")}
            </Button>
          )}
        </div>
      </PageHeader>

      <div className="flex items-center justify-between gap-4 border-y border-border py-5">
        <span className="text-sm text-muted-foreground">{t("thisBuild")}</span>
        <span className="font-mono text-xl font-semibold">
          v{currentVersion}
        </span>
      </div>

      {releases.length > 0 ? (
        <ol className="divide-y divide-border border-y border-border">
          {releases.map((release, index) => {
            const relative = timeAgo(release.publishedAt, now, locale);
            const isCurrentBuild =
              compareVersions(currentVersion, release.version) === 0;
            return (
              <li key={release.version || index} className="py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={release.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("releaseNotesLabel", {
                      version: release.version,
                    })}
                    className="inline-flex min-h-11 items-center font-mono text-xl font-semibold tracking-tight transition-colors hover:text-khaki"
                  >
                    v{release.version}
                  </a>
                  {index === 0 && <Badge>{t("latest")}</Badge>}
                  {isCurrentBuild && (
                    <Badge variant="outline">{t("thisBuild")}</Badge>
                  )}
                </div>
                {release.summary && (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {release.summary}
                  </p>
                )}
                {release.publishedAt && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    <time dateTime={release.publishedAt}>
                      {formatDate(release.publishedAt, locale)}
                    </time>
                    {relative ? ` · ${relative}` : ""}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="border-y border-border py-10 text-center text-sm text-muted-foreground">
          {t("noReleases")}
        </p>
      )}
    </div>
  );
}
