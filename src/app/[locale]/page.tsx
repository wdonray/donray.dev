import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Hero from "@/components/hero";
import dynamic from "next/dynamic";
import { routing } from "@/i18n/routing";

const sectionPlaceholder = () => (
  <div
    aria-hidden="true"
    className="min-h-96 animate-pulse border-y border-border motion-reduce:animate-none"
  />
);

const Projects = dynamic(() => import("@/components/projects"), {
  loading: sectionPlaceholder,
});

const Experience = dynamic(() => import("@/components/experience"), {
  loading: sectionPlaceholder,
});

const PrinciplesTeaser = dynamic(
  () => import("@/components/principles-teaser"),
  {
    loading: sectionPlaceholder,
  },
);

const OpenToConversations = dynamic(
  () => import("@/components/open-to-conversations"),
  {
    loading: sectionPlaceholder,
  },
);

const Skills = dynamic(() => import("@/components/skills"), {
  loading: sectionPlaceholder,
});

const Faq = dynamic(() => import("@/components/faq"), {
  loading: sectionPlaceholder,
});

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-20 px-6 pb-20 sm:gap-24 lg:gap-28 lg:px-10 lg:pb-24">
      <Hero />
      <Projects />
      <Experience />
      <PrinciplesTeaser />
      <OpenToConversations />
      <Skills />
      <Faq />
    </div>
  );
}
