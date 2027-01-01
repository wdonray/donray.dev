"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Eye } from "lucide-react";
import { reportError } from "@/lib/report-error";

/**
 * Live view count for a page, fetched client-side from /api/views.
 * Space is reserved while loading and when unavailable, so the byline
 * does not shift when the count arrives. The label states the start of
 * tracking (October 2026) beside the number.
 */
export default function ViewCount({ path }: { path: string }) {
  const t = useTranslations("viewCount");
  const [views, setViews] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/views?path=${encodeURIComponent(path)}`)
      .then((res) => res.json())
      .then((data: { views: number | null }) => {
        if (cancelled) return;
        if (typeof data.views === "number" && data.views > 0) {
          setViews(data.views);
        } else {
          setUnavailable(true);
        }
      })
      .catch((error) => {
        // Views are decorative; never break the page.
        reportError(error, { location: "ViewCount" });
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  if (views === null) {
    return (
      <span
        className="inline-flex min-w-36 items-center gap-3"
        aria-hidden={!unavailable}
      >
        <span aria-hidden="true">·</span>
        {unavailable ? (
          <span className="sr-only">{t("unavailable")}</span>
        ) : null}
      </span>
    );
  }

  return (
    <span className="inline-flex min-w-36 items-center gap-3">
      <span aria-hidden="true">·</span>
      <span className="inline-flex items-center gap-1">
        <Eye className="size-3.5" aria-hidden="true" />
        {t("label", { count: views })}
      </span>
    </span>
  );
}
