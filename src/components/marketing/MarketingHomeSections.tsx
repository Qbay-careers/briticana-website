import type { HomeHeroData } from "@/components/marketing/homeHero";
import MarketingAboutSection from "@/components/marketing/sections/MarketingAboutSection";
import MarketingBannerSection from "@/components/marketing/sections/MarketingBannerSection";
import MarketingCertificationSection from "@/components/marketing/sections/MarketingCertificationSection";
import MarketingChooseUsSection from "@/components/marketing/sections/MarketingChooseUsSection";
import MarketingCopyrightBar from "@/components/marketing/sections/MarketingCopyrightBar";
import MarketingFooterSection from "@/components/marketing/sections/MarketingFooterSection";
import MarketingHowItWorksSection from "@/components/marketing/sections/MarketingHowItWorksSection";
import MarketingStartupsSection from "@/components/marketing/sections/MarketingStartupsSection";
import MarketingTestimonialsSection from "@/components/marketing/sections/MarketingTestimonialsSection";
import type { Internship, InternshipDomainDoc, SiteSettings, Testimonial } from "@/lib/sanity/types";

export type MarketingHomeSectionsProps = {
  homeHero: HomeHeroData;
  internshipDomains?: InternshipDomainDoc[];
  featuredInternships: Internship[];
  testimonials: Testimonial[];
  siteSettings?: SiteSettings | null;
};

export default function MarketingHomeSections({
  homeHero,
  testimonials,
  siteSettings,
}: MarketingHomeSectionsProps) {
  return (
    <>
      <MarketingBannerSection homeHero={homeHero} />
      <MarketingAboutSection homeHero={homeHero} />
      <MarketingChooseUsSection />
      <MarketingHowItWorksSection />
      <MarketingCertificationSection homeHero={homeHero} />
      <MarketingStartupsSection />
      {homeHero.showTestimonials ? (
        <MarketingTestimonialsSection testimonials={testimonials} homeHero={homeHero} />
      ) : null}
      <MarketingFooterSection settings={siteSettings} />
      <MarketingCopyrightBar />
    </>
  );
}
