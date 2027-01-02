"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Mail } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { fadeInUp } from "@/lib/animations";

const EMAIL = "donrayxwilliams@gmail.com";

/**
 * "Open to conversations": a specific, non-job-seeking availability
 * section. Donray is employed at Justworks; this routes the right inbound
 * (collaboration, mentorship, speaking) instead of recruiter spam.
 */
export default function OpenToConversations() {
  const t = useTranslations("home.conversations");
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionInView = useInView(sectionRef, {
    once: true,
    margin: "-100px",
  });

  const items = t.raw("items") as { title: string; description: string }[];

  return (
    <motion.section
      id="conversations"
      aria-labelledby="conversations-heading"
      ref={sectionRef}
      initial="hidden"
      animate={isSectionInView ? "visible" : "hidden"}
    >
      <div className="space-y-12">
        <SectionHeader
          id="conversations-heading"
          title={t("title")}
          eyebrow={t("eyebrow")}
          isInView={isSectionInView}
        />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <motion.p
              variants={fadeInUp}
              className="max-w-xl text-lg leading-8 text-muted-foreground"
            >
              {t("intro")}
            </motion.p>
            <motion.div
              variants={fadeInUp}
              className="mt-10 rounded-[2rem] bg-muted/70 p-8 sm:p-10"
            >
              <Mail className="size-6" aria-hidden="true" />
              <h3 className="mt-6 font-display text-4xl font-medium tracking-[-0.025em]">
                {t("sayHello")}
              </h3>
              <p className="mt-3 leading-7 text-muted-foreground">
                {t("sayHelloDescription")}
              </p>
              <a
                href={`mailto:${EMAIL}`}
                className="mt-8 inline-flex min-h-11 flex-wrap items-center gap-2 font-medium break-all underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
              >
                {EMAIL}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </motion.div>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {items.map((item, index) => (
              <motion.div
                key={item.title}
                variants={fadeInUp}
                custom={index}
                className="grid gap-3 py-7 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8"
              >
                <h3 className="font-display text-2xl leading-tight font-medium tracking-[-0.02em]">
                  {item.title}
                </h3>
                <p className="leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
