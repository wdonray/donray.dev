"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { fadeInUp } from "@/lib/animations";

interface SkillGroup {
  category: string;
  items: string[];
}

export default function Skills() {
  const t = useTranslations("home.skills");
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const groups = t.raw("groups") as SkillGroup[];

  return (
    <section id="skills" aria-labelledby="skills-heading">
      <div className="space-y-12">
        <SectionHeader
          id="skills-heading"
          title={t("title")}
          eyebrow={t("eyebrow")}
          isInView={isInView}
        />
        <div
          ref={ref}
          className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2 xl:grid-cols-3"
        >
          {groups.map((skillGroup, index) => (
            <motion.div
              key={skillGroup.category}
              className="border-t border-border pt-6"
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              variants={fadeInUp}
              transition={{ delay: index * 0.04 }}
            >
              <h3 className="font-mono text-xs font-medium tracking-[0.16em] text-khaki uppercase">
                {skillGroup.category}
              </h3>
              <div
                className="mt-4 flex flex-wrap gap-x-2 gap-y-1 text-base leading-7 text-muted-foreground"
                role="list"
                aria-label={t("skillsLabel", {
                  category: skillGroup.category,
                })}
              >
                {skillGroup.items.map((skill, skillIndex) => (
                  <span
                    key={skill}
                    role="listitem"
                    className="whitespace-nowrap"
                  >
                    <span>{skill}</span>
                    {skillIndex < skillGroup.items.length - 1 && (
                      <span aria-hidden="true" className="ml-2 text-border">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
