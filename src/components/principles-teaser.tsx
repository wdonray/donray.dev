"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { fadeInUp } from "@/lib/animations";

export default function PrinciplesTeaser() {
  const t = useTranslations("home.principlesTeaser");

  return (
    <motion.section
      id="principles"
      aria-labelledby="principles-teaser-heading"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      className="overflow-hidden rounded-[2rem] bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-14 lg:px-14"
    >
      <motion.p
        variants={fadeInUp}
        className="flex items-center gap-3 font-mono text-xs leading-none font-medium tracking-[0.18em] uppercase opacity-70"
      >
        <span
          className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-current"
          aria-hidden="true"
        />
        {t("eyebrow")}
      </motion.p>
      <motion.h2
        id="principles-teaser-heading"
        variants={fadeInUp}
        className="mt-6 max-w-4xl font-display text-4xl leading-[1.05] font-medium tracking-[-0.03em] text-balance sm:text-6xl"
      >
        {t("title")}
      </motion.h2>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,42rem)_auto] lg:items-end lg:justify-between">
        <motion.p
          variants={fadeInUp}
          className="max-w-2xl text-lg leading-8 opacity-80"
        >
          {t("description")}
        </motion.p>
        <motion.div variants={fadeInUp}>
          <Link
            href="/principles"
            className="inline-flex min-h-11 items-center gap-2 font-medium underline decoration-current/40 underline-offset-8 transition-opacity hover:opacity-75"
          >
            {t("link")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </motion.section>
  );
}
