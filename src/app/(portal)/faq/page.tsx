import type { Metadata } from "next";
import Link from "next/link";

import MarketingFaqSection from "@/components/marketing/sections/MarketingFaqSection";
import { BRITICANA_FAQ_ITEMS } from "@/lib/faqData";
import { buildPageAlternates, PRODUCTION_SITE_URL } from "@/lib/seo/siteSeo";
import "@/styles/authority-pages.css";

export const metadata: Metadata = {
  title: {
    absolute: "Frequently Asked Questions | Briticana",
  },
  description:
    "Find answers to common questions about Briticana project-based internship programs, mentorship, prior experience, and verified certificates.",
  alternates: buildPageAlternates("/faq"),
  openGraph: {
    title: "Frequently Asked Questions | Briticana",
    description:
      "Find answers to common questions about Briticana project-based internship programs, mentorship, prior experience, and verified certificates.",
    url: `${PRODUCTION_SITE_URL}/faq`,
    siteName: "Briticana",
    type: "website",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": `${PRODUCTION_SITE_URL}/faq#webpage`,
      url: `${PRODUCTION_SITE_URL}/faq`,
      name: "Frequently Asked Questions | Briticana",
      isPartOf: { "@id": `${PRODUCTION_SITE_URL}/#website` },
      mainEntity: BRITICANA_FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PRODUCTION_SITE_URL}/faq#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: PRODUCTION_SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "FAQ",
          item: `${PRODUCTION_SITE_URL}/faq`,
        },
      ],
    },
  ],
};

export default function FaqPage() {
  return (
    <div className="briti-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="briti-top-band">
        <div className="briti-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="briti-crumb">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">FAQ</li>
            </ol>
          </nav>
          <h1 style={{ margin: "0 0 10px", fontWeight: 800, color: "#0f172a" }}>
            Frequently Asked Questions
          </h1>
          <p style={{ margin: 0, maxWidth: 680, color: "#475569", fontSize: "1.05rem" }}>
            Clear answers about how Briticana project-based internship programs, industry mentor
            guidance, and verified completion certificates work.
          </p>
        </div>
      </header>

      <MarketingFaqSection />

      <section style={{ padding: "24px 0 64px", textAlign: "center" }}>
        <div className="briti-wrap">
          <p style={{ color: "#475569", marginBottom: "16px" }}>
            Still have questions about choosing the right domain or program?
          </p>
          <div style={{ display: "inline-flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
            <Link
              href="/internships"
              style={{
                padding: "11px 24px",
                borderRadius: "999px",
                background: "#041D42",
                color: "#ffffff",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Explore Internships
            </Link>
            <Link
              href="/contact"
              style={{
                padding: "11px 24px",
                borderRadius: "999px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#0f172a",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
