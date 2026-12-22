"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { fadeInUp } from "@/lib/animations";

interface ExperiencePosition {
  title: string;
  period: string;
  description?: string;
  link?: { href: string; label: string };
  /** Marks the current role. Structural, not translated. */
  current?: boolean;
}

interface ExperienceItem {
  company: string;
  location: string;
  type: string;
  skills?: string[];
  positions: ExperiencePosition[];
}

const isCurrentPosition = (pos: ExperiencePosition) => pos.current === true;

// One job rendered as an Apple "Tech Specs" row: a left label column
// (company + location + type) and a right detail column (roles timeline +
// skills), separated from the previous row by a hairline divider. On mobile
// the two columns stack.
function JobEntry({
  exp,
  index,
  isInView,
  connectTop = false,
  connectBottom = false,
  t,
}: {
  exp: ExperienceItem;
  index: number;
  isInView: boolean;
  connectTop?: boolean;
  connectBottom?: boolean;
  t: ReturnType<typeof useTranslations<"home.experience">>;
}) {
  return (
    <motion.div
      className="grid gap-x-12 gap-y-5 border-t border-border pt-10 md:grid-cols-[minmax(0,16rem)_1fr]"
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={fadeInUp}
      transition={{ delay: index * 0.05 }}
      role="listitem"
    >
      <div className="space-y-3 md:sticky md:top-28 md:self-start">
        <h3 className="font-display text-3xl leading-none font-medium tracking-[-0.02em]">
          {exp.company}
        </h3>
        <div
          className="space-y-1 text-sm leading-6 text-muted-foreground"
          role="group"
          aria-label={t("companyDetails", { company: exp.company })}
        >
          <p>{exp.location}</p>
          <p>{exp.type}</p>
        </div>
      </div>

      <div className="relative">
        <span
          className={`absolute top-[0.875rem] bottom-0 left-0 w-px bg-border ${
            connectTop ? "md:-top-[5.5rem]" : ""
          } ${connectBottom ? "md:-bottom-12" : ""}`}
          aria-hidden="true"
        />
        <div
          className="space-y-8"
          role="list"
          aria-label={t("rolesAt", { company: exp.company })}
        >
          {exp.positions.map((pos, posIndex) => (
            <div
              key={`position-${posIndex}-${pos.title.toLowerCase().replace(/\s+/g, "-")}`}
              className="relative pl-6"
              role="listitem"
            >
              {isCurrentPosition(pos) && (
                <span
                  className="absolute top-[0.875rem] -bottom-8 left-0 w-px bg-khaki"
                  aria-hidden="true"
                />
              )}
              <span
                className={`absolute top-[0.625rem] -left-[3.5px] size-2 rounded-full ring-4 ring-background ${
                  isCurrentPosition(pos) ? "bg-khaki" : "bg-border"
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h4 className="text-xl font-semibold tracking-tight">
                  {pos.title}
                </h4>
                {isCurrentPosition(pos) && (
                  <span className="font-mono text-xs font-medium tracking-[0.14em] text-khaki uppercase">
                    {t("current")}
                  </span>
                )}
              </div>
              <p className="mt-2 font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase">
                {pos.period}
              </p>
              {pos.description && (
                <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
                  {pos.description}
                </p>
              )}
              {pos.link && (
                <a
                  href={pos.link.href}
                  className="mt-3 inline-flex min-h-11 items-center gap-1 font-medium underline decoration-khaki/60 underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
                >
                  {pos.link.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>

        {exp.skills && (
          <p
            className="mt-8 pl-6 font-mono text-xs leading-6 tracking-wide text-muted-foreground"
            aria-label={t("technologiesAt", { company: exp.company })}
          >
            {exp.skills.join(" · ")}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function Experience() {
  const t = useTranslations("home.experience");
  const [showOlderExperiences, setShowOlderExperiences] = useState(false);
  const sectionRef = useRef(null);
  const companiesRef = useRef(null);
  const isSectionInView = useInView(sectionRef, {
    once: true,
    margin: "-100px",
  });
  const isCompaniesInView = useInView(companiesRef, {
    once: true,
    margin: "-100px",
  });

  const experiences = t.raw("jobs") as ExperienceItem[];
  const recentExperiences = experiences.slice(0, 4);
  const olderExperiences = experiences.slice(4);

  const toggleOlderExperiences = () => {
    setShowOlderExperiences(!showOlderExperiences);
    if (!showOlderExperiences) {
      // Wait for the animation to start before scrolling
      setTimeout(() => {
        const element = document.getElementById("older-experiences");
        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 300);
    }
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      ref={sectionRef}
    >
      <div className="space-y-12">
        <SectionHeader
          id="experience-heading"
          title={t("title")}
          eyebrow={t("eyebrow")}
          isInView={isSectionInView}
        />
        <div
          ref={companiesRef}
          className="space-y-12"
          role="list"
          aria-label={t("timelineLabel")}
        >
          {recentExperiences.map((exp, index) => (
            <JobEntry
              key={`company-${index}-${exp.company.toLowerCase().replace(/\s+/g, "-")}`}
              exp={exp}
              index={index}
              isInView={isCompaniesInView}
              connectTop={index > 0}
              connectBottom={
                index < recentExperiences.length - 1 || showOlderExperiences
              }
              t={t}
            />
          ))}
        </div>

        {olderExperiences.length > 0 && (
          <div className="space-y-12">
            <button
              onClick={toggleOlderExperiences}
              className="mx-auto flex min-h-11 cursor-pointer items-center gap-2 font-medium underline decoration-border underline-offset-8 transition-colors hover:text-khaki hover:decoration-khaki"
              aria-expanded={showOlderExperiences}
            >
              <ChevronDown
                className={`size-4 transition-transform duration-300 ${
                  showOlderExperiences ? "rotate-180" : ""
                }`}
              />
              <span className="font-medium">
                {showOlderExperiences ? t("hideEarlier") : t("viewEarlier")}
              </span>
            </button>

            <AnimatePresence>
              {showOlderExperiences && (
                <motion.div
                  id="older-experiences"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="space-y-12 overflow-hidden"
                  role="list"
                  aria-label={t("earlierLabel")}
                >
                  {olderExperiences.map((exp, index) => (
                    <JobEntry
                      key={`company-${index + 4}-${exp.company.toLowerCase().replace(/\s+/g, "-")}`}
                      exp={exp}
                      index={index}
                      isInView={isCompaniesInView}
                      connectTop
                      connectBottom={index < olderExperiences.length - 1}
                      t={t}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
