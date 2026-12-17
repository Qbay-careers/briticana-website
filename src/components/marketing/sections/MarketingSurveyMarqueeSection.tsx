"use client";

import { useState, type ReactNode } from "react";

type CountryCode =
  | "UK"
  | "IE"
  | "DE"
  | "SE"
  | "FI"
  | "NL"
  | "BE"
  | "DK"
  | "NO"
  | "EE"
  | "PL"
  | "AT"
  | "FR";

type EmployerItem = {
  name: string;
  country?: CountryCode;
  styleClass: "s1" | "s2" | "s3" | "s4";
};

type UniversityItem = {
  name: string;
  imgSrc: string | null;
  crestText: string;
};

type CountryItem = {
  name: string;
  code: CountryCode;
};

const EMPLOYERS: EmployerItem[] = [
  { name: "MGS Pharmaceutical", styleClass: "s1" },
  { name: "House of Spices Ltd", styleClass: "s2" },
  { name: "Hyundai", country: "IE", styleClass: "s3" },
  { name: "Avery Dennison", country: "IE", styleClass: "s4" },
  { name: "National Grid", country: "UK", styleClass: "s1" },
  { name: "JSM Group", country: "UK", styleClass: "s2" },
  { name: "Boots Healthcare", country: "IE", styleClass: "s3" },
  { name: "Fraunhofer", country: "DE", styleClass: "s4" },
  { name: "Sanofi", country: "IE", styleClass: "s1" },
  { name: "Sun Life", country: "IE", styleClass: "s2" },
  { name: "Open Cosmos", country: "UK", styleClass: "s3" },
  { name: "Personaservice", country: "DE", styleClass: "s4" },
  { name: "Kainos", country: "UK", styleClass: "s1" },
  { name: "Luminance", country: "UK", styleClass: "s2" },
  { name: "APC Rayleigh", country: "UK", styleClass: "s3" },
  { name: "New Orbits Space Ltd", country: "UK", styleClass: "s4" },
];

const UNIVERSITIES: UniversityItem[] = [
  { name: "University of Manchester", imgSrc: "https://www.google.com/s2/favicons?domain=manchester.ac.uk&sz=128", crestText: "M" },
  { name: "University College London", imgSrc: "https://www.google.com/s2/favicons?domain=ucl.ac.uk&sz=128", crestText: "UCL" },
  { name: "King's College London", imgSrc: "https://www.google.com/s2/favicons?domain=kcl.ac.uk&sz=128", crestText: "K" },
  { name: "University of Leeds", imgSrc: "https://www.google.com/s2/favicons?domain=leeds.ac.uk&sz=128", crestText: "UL" },
  { name: "University of Birmingham", imgSrc: "https://www.google.com/s2/favicons?domain=birmingham.ac.uk&sz=128", crestText: "UB" },
  { name: "Coventry University", imgSrc: "https://icons.duckduckgo.com/ip3/coventry.ac.uk.ico", crestText: "CU" },
  { name: "University of Hertfordshire", imgSrc: "https://www.google.com/s2/favicons?domain=herts.ac.uk&sz=128", crestText: "UH" },
  { name: "Ulster University", imgSrc: "https://www.google.com/s2/favicons?domain=ulster.ac.uk&sz=128", crestText: "UU" },
  { name: "University of Glasgow", imgSrc: "https://www.google.com/s2/favicons?domain=gla.ac.uk&sz=128", crestText: "UG" },
  { name: "University of Edinburgh", imgSrc: "https://icons.duckduckgo.com/ip3/ed.ac.uk.ico", crestText: "UE" },
  { name: "University of Bristol", imgSrc: "https://www.google.com/s2/favicons?domain=bristol.ac.uk&sz=128", crestText: "UB" },
  { name: "University of Nottingham", imgSrc: "https://www.google.com/s2/favicons?domain=nottingham.ac.uk&sz=128", crestText: "N" },
  { name: "University of Greenwich", imgSrc: "https://www.google.com/s2/favicons?domain=gre.ac.uk&sz=128", crestText: "G" },
  { name: "Middlesex University", imgSrc: "https://icons.duckduckgo.com/ip3/mdx.ac.uk.ico", crestText: "MX" },
  { name: "University of East London", imgSrc: "https://www.google.com/s2/favicons?domain=uel.ac.uk&sz=128", crestText: "UEL" },
  { name: "Trinity College Dublin", imgSrc: "https://www.google.com/s2/favicons?domain=tcd.ie&sz=128", crestText: "TD" },
  { name: "University College Dublin", imgSrc: "https://www.google.com/s2/favicons?domain=ucd.ie&sz=128", crestText: "UCD" },
  { name: "Dublin City University", imgSrc: "https://www.google.com/s2/favicons?domain=dcu.ie&sz=128", crestText: "DCU" },
  { name: "University of Galway", imgSrc: "https://www.google.com/s2/favicons?domain=universityofgalway.ie&sz=128", crestText: "G" },
  { name: "University College Cork", imgSrc: "https://www.google.com/s2/favicons?domain=ucc.ie&sz=128", crestText: "UCC" },
  { name: "University of Limerick", imgSrc: "https://www.google.com/s2/favicons?domain=ul.ie&sz=128", crestText: "UL" },
  { name: "Maynooth University", imgSrc: "https://www.google.com/s2/favicons?domain=maynoothuniversity.ie&sz=128", crestText: "MU" },
  { name: "TU Dublin", imgSrc: "https://www.google.com/s2/favicons?domain=tudublin.ie&sz=128", crestText: "TUD" },
  { name: "Technical University of Munich", imgSrc: "https://www.google.com/s2/favicons?domain=tum.de&sz=128", crestText: "TUM" },
  { name: "LMU Munich", imgSrc: "https://www.google.com/s2/favicons?domain=lmu.de&sz=128", crestText: "LMU" },
  { name: "Heidelberg University", imgSrc: "https://www.google.com/s2/favicons?domain=uni-heidelberg.de&sz=128", crestText: "HD" },
  { name: "Humboldt University of Berlin", imgSrc: "https://www.google.com/s2/favicons?domain=hu-berlin.de&sz=128", crestText: "HU" },
  { name: "Free University of Berlin", imgSrc: "https://www.google.com/s2/favicons?domain=fu-berlin.de&sz=128", crestText: "FU" },
  { name: "TU Berlin", imgSrc: "https://www.google.com/s2/favicons?domain=tu.berlin&sz=128", crestText: "TUB" },
  { name: "RWTH Aachen University", imgSrc: "https://www.google.com/s2/favicons?domain=rwth-aachen.de&sz=128", crestText: "RW" },
  { name: "Karlsruhe Institute of Technology", imgSrc: "https://www.google.com/s2/favicons?domain=kit.edu&sz=128", crestText: "KIT" },
  { name: "University of Hamburg", imgSrc: "https://www.google.com/s2/favicons?domain=uni-hamburg.de&sz=128", crestText: "H" },
  { name: "University of Helsinki", imgSrc: "https://www.google.com/s2/favicons?domain=helsinki.fi&sz=128", crestText: "H" },
  { name: "Aalto University", imgSrc: "https://www.google.com/s2/favicons?domain=aalto.fi&sz=128", crestText: "A" },
  { name: "Tampere University", imgSrc: "https://www.google.com/s2/favicons?domain=tuni.fi&sz=128", crestText: "TAU" },
  { name: "University of Turku", imgSrc: "https://www.google.com/s2/favicons?domain=utu.fi&sz=128", crestText: "UTU" },
  { name: "University of Oulu", imgSrc: "https://www.google.com/s2/favicons?domain=oulu.fi&sz=128", crestText: "UO" },
  { name: "Lund University", imgSrc: "https://www.google.com/s2/favicons?domain=lu.se&sz=128", crestText: "L" },
  { name: "Uppsala University", imgSrc: "https://www.google.com/s2/favicons?domain=uu.se&sz=128", crestText: "UU" },
  { name: "Stockholm University", imgSrc: "https://www.google.com/s2/favicons?domain=su.se&sz=128", crestText: "SU" },
  { name: "Chalmers University of Technology", imgSrc: "https://www.google.com/s2/favicons?domain=chalmers.se&sz=128", crestText: "CTH" },
];

const COUNTRIES: CountryItem[] = [
  { name: "United Kingdom", code: "UK" },
  { name: "Ireland", code: "IE" },
  { name: "Germany", code: "DE" },
  { name: "Sweden", code: "SE" },
  { name: "Finland", code: "FI" },
  { name: "Netherlands", code: "NL" },
  { name: "Belgium", code: "BE" },
  { name: "Denmark", code: "DK" },
  { name: "Norway", code: "NO" },
  { name: "Estonia", code: "EE" },
  { name: "Poland", code: "PL" },
  { name: "Austria", code: "AT" },
  { name: "France", code: "FR" },
];

function FlagIcon({ code, className }: { code: CountryCode; className?: string }): ReactNode {
  switch (code) {
    case "UK":
      return (
        <svg viewBox="0 0 60 40" className={className} aria-hidden="true">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" strokeWidth="8" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4" />
          <path d="M30,0 V40 M0,20 H60" stroke="#fff" strokeWidth="12" />
          <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="7" />
        </svg>
      );
    case "IE":
      return (
        <svg viewBox="0 0 3 2" className={className} aria-hidden="true">
          <rect width="1" height="2" x="0" fill="#169B62" />
          <rect width="1" height="2" x="1" fill="#FFFFFF" />
          <rect width="1" height="2" x="2" fill="#FF883E" />
        </svg>
      );
    case "DE":
      return (
        <svg viewBox="0 0 5 3" className={className} aria-hidden="true">
          <rect width="5" height="1" y="0" fill="#000000" />
          <rect width="5" height="1" y="1" fill="#DD0000" />
          <rect width="5" height="1" y="2" fill="#FFCE00" />
        </svg>
      );
    case "SE":
      return (
        <svg viewBox="0 0 16 10" className={className} aria-hidden="true">
          <rect width="16" height="10" fill="#006AA7" />
          <rect x="5" width="2" height="10" fill="#FECC00" />
          <rect y="4" width="16" height="2" fill="#FECC00" />
        </svg>
      );
    case "FI":
      return (
        <svg viewBox="0 0 18 11" className={className} aria-hidden="true">
          <rect width="18" height="11" fill="#FFFFFF" />
          <rect x="5" width="3" height="11" fill="#003580" />
          <rect y="4" width="18" height="3" fill="#003580" />
        </svg>
      );
    case "NL":
      return (
        <svg viewBox="0 0 9 6" className={className} aria-hidden="true">
          <rect width="9" height="2" y="0" fill="#AE1C28" />
          <rect width="9" height="2" y="2" fill="#FFFFFF" />
          <rect width="9" height="2" y="4" fill="#21468B" />
        </svg>
      );
    case "BE":
      return (
        <svg viewBox="0 0 3 2" className={className} aria-hidden="true">
          <rect width="1" height="2" x="0" fill="#000000" />
          <rect width="1" height="2" x="1" fill="#FAE042" />
          <rect width="1" height="2" x="2" fill="#ED2939" />
        </svg>
      );
    case "DK":
      return (
        <svg viewBox="0 0 37 28" className={className} aria-hidden="true">
          <rect width="37" height="28" fill="#C60C30" />
          <rect x="12" width="4" height="28" fill="#FFFFFF" />
          <rect y="12" width="37" height="4" fill="#FFFFFF" />
        </svg>
      );
    case "NO":
      return (
        <svg viewBox="0 0 22 16" className={className} aria-hidden="true">
          <rect width="22" height="16" fill="#BA0C2F" />
          <rect x="6" width="4" height="16" fill="#FFFFFF" />
          <rect y="6" width="22" height="4" fill="#FFFFFF" />
          <rect x="7" width="2" height="16" fill="#00205B" />
          <rect y="7" width="22" height="2" fill="#00205B" />
        </svg>
      );
    case "EE":
      return (
        <svg viewBox="0 0 33 21" className={className} aria-hidden="true">
          <rect width="33" height="7" y="0" fill="#0072CE" />
          <rect width="33" height="7" y="7" fill="#000000" />
          <rect width="33" height="7" y="14" fill="#FFFFFF" />
        </svg>
      );
    case "PL":
      return (
        <svg viewBox="0 0 8 5" className={className} aria-hidden="true">
          <rect width="8" height="2.5" y="0" fill="#FFFFFF" />
          <rect width="8" height="2.5" y="2.5" fill="#DC143C" />
        </svg>
      );
    case "AT":
      return (
        <svg viewBox="0 0 9 6" className={className} aria-hidden="true">
          <rect width="9" height="2" y="0" fill="#ED2939" />
          <rect width="9" height="2" y="2" fill="#FFFFFF" />
          <rect width="9" height="2" y="4" fill="#ED2939" />
        </svg>
      );
    case "FR":
      return (
        <svg viewBox="0 0 3 2" className={className} aria-hidden="true">
          <rect width="1" height="2" x="0" fill="#0055A4" />
          <rect width="1" height="2" x="1" fill="#FFFFFF" />
          <rect width="1" height="2" x="2" fill="#EF4135" />
        </svg>
      );
  }
}

function UniversityEmblem({ uni }: { uni: UniversityItem }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (!uni.imgSrc || errored) {
    return (
      <span className="briti-uni__crest" aria-hidden="true">
        {uni.crestText}
      </span>
    );
  }

  return (
    <span className="briti-uni__emb" aria-hidden="true">
      {!loaded ? (
        <span className="briti-uni__crest briti-uni__crest--placeholder">
          {uni.crestText}
        </span>
      ) : null}
      <img
        src={uni.imgSrc}
        alt=""
        width={36}
        height={36}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        className={loaded ? "is-loaded" : "is-loading"}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
      />
    </span>
  );
}

export default function MarketingSurveyMarqueeSection() {
  return (
    <section className="briti-survey-marquee-section position-relative" aria-label="Briticana Network Highlights">
      <div className="container mw-1380">
        <h2 className="visually-hidden">Build Real-World Skills Through Projects</h2>

        {/* Row 1: Where interns have been hired */}
        <div className="briti-band briti-band--first">
          <div className="briti-band__header">
            <h3>Where interns have been hired</h3>
            <span>
              <b>{EMPLOYERS.length}</b> employers
            </span>
          </div>
          <div className="briti-marquee" style={{ ["--dur" as string]: "55s" }}>
            <div className="briti-marquee__track">
              {[0, 1].map((dupIdx) => (
                <div
                  key={dupIdx}
                  className="briti-marquee__group"
                  aria-hidden={dupIdx === 1 ? "true" : undefined}
                >
                  {EMPLOYERS.map((emp, idx) => (
                    <div
                      key={`${dupIdx}-${emp.name}-${idx}`}
                      className="briti-co briti-co--gray"
                    >
                      <span className={`briti-co__wm briti-co__wm--${emp.styleClass}`}>
                        {emp.name}
                      </span>
                      {emp.country ? (
                        <span className="briti-co__cc">
                          <FlagIcon code={emp.country} className="briti-co__flag" />
                          <span>{emp.country}</span>
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Students from these universities (reverse direction) */}
        <div className="briti-band">
          <div className="briti-band__header">
            <h3>Students from these universities</h3>
          </div>
          <div className="briti-marquee briti-marquee--rev" style={{ ["--dur" as string]: "65s" }}>
            <div className="briti-marquee__track">
              {[0, 1].map((dupIdx) => (
                <div
                  key={dupIdx}
                  className="briti-marquee__group"
                  aria-hidden={dupIdx === 1 ? "true" : undefined}
                >
                  {UNIVERSITIES.map((uni, idx) => (
                    <div
                      key={`${dupIdx}-${uni.name}-${idx}`}
                      className="briti-uni briti-uni--gray"
                    >
                      <UniversityEmblem uni={uni} />
                      <b>{uni.name}</b>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Countries taking part (heading removed) */}
        <div className="briti-band">
          <div className="briti-marquee" style={{ ["--dur" as string]: "45s" }}>
            <div className="briti-marquee__track">
              {[0, 1].map((dupIdx) => (
                <div
                  key={dupIdx}
                  className="briti-marquee__group"
                  aria-hidden={dupIdx === 1 ? "true" : undefined}
                >
                  {COUNTRIES.map((country, idx) => (
                    <div
                      key={`${dupIdx}-${country.code}-${idx}`}
                      className="briti-ctry"
                    >
                      <FlagIcon code={country.code} className="briti-ctry__flag" />
                      <b>{country.name}</b>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
