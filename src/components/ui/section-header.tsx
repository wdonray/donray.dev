interface SectionHeaderProps {
  id: string;
  title: string;
  eyebrow?: string;
  /**
   * Kept for call-site compatibility. Headings no longer animate:
   * they must be visible in print, without JavaScript, with reduced
   * motion, and in full-page screenshots taken before scrolling, so
   * visibility never depends on IntersectionObserver or opacity.
   */
  isInView?: boolean;
}

export function SectionHeader({ id, title, eyebrow }: SectionHeaderProps) {
  return (
    <div className="space-y-4">
      {eyebrow && (
        <p className="flex items-center gap-4">
          <span
            className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-khaki"
            aria-hidden="true"
          />
          <span className="font-mono text-xs leading-none font-medium tracking-[0.18em] text-khaki uppercase">
            {eyebrow}
          </span>
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
        </p>
      )}
      <h2
        id={id}
        className="font-display text-4xl leading-none font-medium tracking-[-0.025em] text-balance sm:text-5xl"
      >
        {title}
      </h2>
    </div>
  );
}
