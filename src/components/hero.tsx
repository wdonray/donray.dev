"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Mail } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { fadeInUpWithDelay, imageScale } from "@/lib/animations";

interface ProofItem {
  value: string;
  label: string;
}

export default function Hero() {
  const t = useTranslations("home.hero");
  // Full years since career start (Jun 2019), so Jan 2027 reads 7+, not 8+.
  const now = new Date();
  const yearsSince2019 =
    now.getFullYear() - 2019 - (now.getMonth() < 5 ? 1 : 0);
  const proof = t.raw("proof") as ProofItem[];

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="pt-24 sm:pt-32"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)] lg:gap-16 xl:gap-20">
        <div id="hero-content" className="max-w-3xl">
          <motion.p
            className="flex items-center gap-3 font-mono text-xs leading-none font-medium tracking-[0.18em] text-khaki uppercase"
            {...fadeInUpWithDelay(0)}
          >
            <span
              className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-khaki"
              aria-hidden="true"
            />
            {t("eyebrow")}
          </motion.p>

          <motion.h1
            id="hero-heading"
            className="mt-5 font-display text-[3.4rem] sm:mt-6 sm:text-7xl leading-[0.95] font-medium tracking-[-0.035em] text-balance lg:text-8xl"
            {...fadeInUpWithDelay(0.05)}
          >
            {t("greeting")}
          </motion.h1>

          <motion.p
            className="mt-5 font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground sm:mt-6 uppercase"
            {...fadeInUpWithDelay(0.1)}
          >
            {t("role")}
          </motion.p>

          <motion.h2
            className="mt-3 max-w-2xl font-display text-3xl leading-tight font-medium tracking-[-0.02em] text-balance sm:text-4xl"
            {...fadeInUpWithDelay(0.15)}
          >
            {t("valueProposition")}
          </motion.h2>

          <motion.p
            className="mt-5 max-w-xl text-base leading-7 sm:mt-6 sm:text-lg sm:leading-8 text-muted-foreground"
            {...fadeInUpWithDelay(0.2)}
          >
            {t.rich("intro", {
              count: yearsSince2019,
              principles: (chunks) => (
                <Link
                  href="/principles"
                  className="font-medium text-foreground underline decoration-khaki/60 underline-offset-4 hover:decoration-khaki"
                >
                  {chunks}
                </Link>
              ),
              years: (chunks) => (
                <span className="font-semibold text-foreground">{chunks}</span>
              ),
            })}
          </motion.p>

          <motion.div
            className="mt-7 flex flex-col gap-2 sm:mt-8 sm:gap-3 sm:flex-row sm:items-center"
            {...fadeInUpWithDelay(0.25)}
          >
            <Button
              size="lg"
              className="h-12 cursor-pointer px-6 text-base"
              asChild
            >
              <a
                href="mailto:donrayxwilliams@gmail.com"
                aria-label={t("contactViaEmail")}
              >
                <Mail className="size-4" aria-hidden="true" />
                {t("contactMe")}
              </a>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="h-12 cursor-pointer px-4 text-base underline decoration-border underline-offset-8 hover:bg-transparent hover:text-khaki hover:decoration-khaki"
              asChild
            >
              <a
                href="https://donray-public.s3.us-east-1.amazonaws.com/Donray+Williams+Frontend+Engineer.pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("viewResume")}
              >
                {t("viewResume")}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </motion.div>
        </div>

        <motion.div
          {...imageScale}
          transition={{ ...imageScale.transition, delay: 0.15 }}
          className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-t-[10rem] rounded-b-[2rem] shadow-xl shadow-foreground/10 sm:rounded-t-[14rem] lg:aspect-[4/5] lg:max-w-[32rem]"
          id="hero-image"
        >
          <Image
            src="/hero-father-son-v4.webp"
            alt={t("headshotAlt")}
            fill
            className="object-cover object-[50%_35%]"
            priority
            quality={100}
            sizes="(max-width: 1024px) 100vw, 512px"
          />
        </motion.div>
      </div>

      <motion.dl
        aria-label={t("proofLabel")}
        className="mt-14 grid grid-cols-2 border-y border-border lg:mt-20 lg:grid-cols-4"
        {...fadeInUpWithDelay(0.3)}
      >
        {proof.map((item, index) => (
          <div
            key={`${item.value}-${item.label}`}
            className={`flex flex-col px-1 py-6 sm:px-6 lg:py-8 ${
              index % 2 === 1 ? "border-l border-border" : ""
            } ${index > 1 ? "border-t border-border lg:border-t-0" : ""} ${
              index > 0 ? "lg:border-l lg:border-border" : ""
            }`}
          >
            <dt className="order-2 mt-2 block text-sm leading-6 text-muted-foreground">
              {item.label}
            </dt>
            <dd className="order-1 font-display text-4xl leading-none font-medium tracking-[-0.03em] sm:text-5xl">
              {item.value}
            </dd>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}
