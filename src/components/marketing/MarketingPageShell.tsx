import type { HomeHeroData } from "@/components/marketing/homeHero";
import FloatingWhatsAppButton from "@/components/marketing/FloatingWhatsAppButton";
import HomeInternshipPopup from "@/components/marketing/HomeInternshipPopup";
import MarketingHomeSections from "@/components/marketing/MarketingHomeSections";
import MarketingNav from "@/components/marketing/MarketingNav";
import type { Internship, InternshipDomainDoc, SiteSettings, Testimonial } from "@/lib/sanity/types";

import "@/styles/home-internship-popup.css";

type MarketingPageShellProps = {
  homeHero: HomeHeroData;
  internshipDomains?: InternshipDomainDoc[];
  featuredInternships: Internship[];
  testimonials: Testimonial[];
  siteSettings?: SiteSettings | null;
};

export default function MarketingPageShell({
  homeHero,
  internshipDomains = [],
  featuredInternships,
  testimonials,
  siteSettings,
}: MarketingPageShellProps) {
  return (
    <div className="marketing-home-root">
      {/* First on initial visit: Poster roll-down stage covers immediately from SSR, revealing crisp hero once dismissed */}
      <HomeInternshipPopup />
      <MarketingNav settings={siteSettings} />
      <MarketingHomeSections
        homeHero={homeHero}
        internshipDomains={internshipDomains}
        featuredInternships={featuredInternships}
        testimonials={testimonials}
        siteSettings={siteSettings}
      />
      <FloatingWhatsAppButton settings={siteSettings} />
    </div>
  );
}
