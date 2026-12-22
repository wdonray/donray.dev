import { motion } from "framer-motion";

interface SectionHeaderProps {
  id: string;
  title: string;
  eyebrow?: string;
  isInView: boolean;
}

export function SectionHeader({
  id,
  title,
  eyebrow,
  isInView,
}: SectionHeaderProps) {
  return (
    <div className="space-y-4">
      {eyebrow && (
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0, y: 8 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.35 }}
        >
          <span
            className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-khaki"
            aria-hidden="true"
          />
          <span className="font-mono text-xs leading-none font-medium tracking-[0.18em] text-khaki uppercase">
            {eyebrow}
          </span>
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
        </motion.div>
      )}
      <motion.h2
        id={id}
        className="font-display text-4xl leading-none font-medium tracking-[-0.025em] text-balance sm:text-5xl"
        initial={{ opacity: 0, y: 16 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.45, delay: 0.08 }}
      >
        {title}
      </motion.h2>
    </div>
  );
}
