/**
 * Structured data (JSON-LD) for the site. The Person schema feeds Google's
 * knowledge panel and is the entity signal AI answer engines parse for
 * "who is X" queries.
 */

export interface PersonSchema {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  url: string;
  image: {
    "@type": "ImageObject";
    url: string;
    width: number;
    height: number;
    caption: string;
  };
  jobTitle: string;
  worksFor: { "@type": "Organization"; name: string };
  sameAs: string[];
  knowsAbout: string[];
  address: {
    "@type": "PostalAddress";
    // Human-facing location granularity is "NYC Metro" (see AGENTS.md);
    // do not publish a finer-grained home locality here.
    addressLocality: string;
    addressCountry: string;
  };
}

export function getPersonJsonLd(): PersonSchema {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Donray Williams",
    url: "https://www.donray.dev",
    image: {
      "@type": "ImageObject",
      url: "https://www.donray.dev/search-portrait.jpg",
      width: 1200,
      height: 1200,
      caption: "Donray Williams, Frontend Engineering Manager",
    },
    jobTitle: "Engineering Manager",
    worksFor: {
      "@type": "Organization",
      name: "Justworks",
    },
    sameAs: [
      "https://github.com/wdonray",
      "https://www.linkedin.com/in/donrayxwilliams/",
    ],
    knowsAbout: [
      "Engineering Management",
      "Frontend Development",
      "JavaScript",
      "TypeScript",
      "Vue",
      "Next.js",
      "React",
      "Ruby on Rails",
      "Go",
      "Vitest",
      "Playwright",
      "GitHub Actions",
      "AWS",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "NYC Metro",
      addressCountry: "US",
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqPageSchema {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: {
    "@type": "Question";
    name: string;
    acceptedAnswer: { "@type": "Answer"; text: string };
  }[];
}

export function getFaqJsonLd(faqs: FaqItem[]): FaqPageSchema {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/**
 * Serialize JSON-LD for injection into a <script> tag.
 *
 * Escapes `<` so a `</script>` sequence in data can never break out of the
 * script element (XSS defense in depth). The data is currently all static,
 * but this makes the serialization safe by construction.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
