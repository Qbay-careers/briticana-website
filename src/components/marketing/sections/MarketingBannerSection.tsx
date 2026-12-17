"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import type { HomeHeroData } from "@/components/marketing/homeHero";
import MarketingSurveyMarqueeSection from "@/components/marketing/sections/MarketingSurveyMarqueeSection";
import UkEuropeGoldMap from "@/components/marketing/sections/UkEuropeGoldMap";

export type MarketingBannerSectionProps = {
  homeHero: HomeHeroData;
};

const HERO_MAP_PILLARS: { id: string; label: string; icon: ReactNode }[] = [
  {
    id: "build-real-skills",
    label: "Build Real Skills",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M8.5 8.5L4.5 12L8.5 15.5M15.5 8.5L19.5 12L15.5 15.5M13.2 6.5L10.8 17.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: "work-globally",
    label: "Work Globally",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
        <ellipse cx="12" cy="12" rx="3.8" ry="8.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4.2 9.2H19.8M4.2 14.8H19.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "learn-from-experts",
    label: "Learn from Experts",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="9" cy="8.5" r="2.6" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="15.5" cy="9" r="2.3" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M4.5 17.5C4.5 15.1 6.5 13.5 9 13.5C11.5 13.5 13.5 15.1 13.5 17.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M13.8 17.5C14 15.5 15.5 14.2 17.5 14.2C19.3 14.2 20.6 15.4 20.8 17.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "get-certified",
    label: "Get Certified",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="14" height="15" rx="2" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="10.5" r="2.6" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M10.6 12.8L9.8 17L12 15.8L14.2 17L13.4 12.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

function WhiteEuEmblem() {
  const coords = [
    [12, 12], [16.67, 12], [21.33, 12], [26, 12],
    [26, 16.67], [26, 21.33], [26, 26],
    [21.33, 26], [16.67, 26], [12, 26],
    [12, 21.33], [12, 16.67],
  ];

  return (
    <span className="briti-royal-hero__emblem" aria-hidden="true">
      <svg width="38" height="38" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="19" cy="19" r="19" fill="#FFFFFF" />
        {coords.map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="1.25" fill="#082650" />
        ))}
      </svg>
    </span>
  );
}

export default function MarketingBannerSection({ homeHero }: MarketingBannerSectionProps) {
  return (
    <>
      {/* 1. Royal Blue Hero Banner with Clean Blue Global Map & 4 Bottom-Right Pillars */}
      <section className="banner-area briti-royal-hero position-relative">
        <div className="briti-royal-hero__top">
          <div className="container mw-1380 position-relative">
            <div className="briti-royal-hero__grid">
              {/* Left Column: Eyebrow, 3-Line Headline, Supporting Text & Pill CTAs */}
              <div className="briti-royal-hero__content">
                <div className="briti-royal-hero__eyebrow">
                  <WhiteEuEmblem />
                  <span className="briti-royal-hero__eyebrow-text">
                    Europe&apos;s Premier Project Experience Platform
                  </span>
                </div>

                <h1 className="briti-royal-hero__headline">
                  <span className="briti-royal-hero__headline-line">
                    Are You Looking for Real-World
                  </span>
                  <span className="briti-royal-hero__headline-accent">
                    Internship Opportunities?
                  </span>
                </h1>

                <p className="briti-royal-hero__subheadline">
                  Join internship programs, work with industry mentors, and get a verified
                  certificate to boost your career.
                </p>

                <div className="briti-royal-hero__actions">
                  <Link
                    href="/internships"
                    className="briti-royal-hero__btn-primary"
                    prefetch={true}
                  >
                    <span>{homeHero.ctaApplyLabel || "Apply Now"}</span>
                    <i className="ri-arrow-right-line" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/internships"
                    className="briti-royal-hero__btn-secondary"
                    prefetch={true}
                  >
                    <span>Explore Programs</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Clean Blue Global Map + 4 Bottom Feature Icons */}
              <div className="briti-royal-hero__map-col">
                <h2 className="visually-hidden">Europe &amp; Global Project Network</h2>
                <UkEuropeGoldMap />

                <div className="briti-royal-hero__pillars" role="list">
                  {HERO_MAP_PILLARS.map((pillar) => (
                    <div key={pillar.id} className="briti-royal-hero__pillar" role="listitem">
                      <span className="briti-royal-hero__pillar-icon" aria-hidden="true">
                        {pillar.icon}
                      </span>
                      <span className="briti-royal-hero__pillar-title">{pillar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-Row Survey Marquee Section Directly Below the Hero */}
      <MarketingSurveyMarqueeSection />
    </>
  );
}
