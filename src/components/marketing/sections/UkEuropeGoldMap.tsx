"use client";

import { useId } from "react";

export default function UkEuropeGoldMap() {
  const filterId = `hero-map-navy-${useId().replace(/:/g, "")}`;

  return (
    <div className="briti-royal-hero__map-wrap" aria-hidden="true">
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }}
      >
        <defs>
          {/* Exact sRGB affine remap shifting #003885 map ocean pixels to #082650 while keeping continents crisp */}
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="
                0.9686 0      0      0  0.0314
                0      1.0905 0      0 -0.0905
                0      0      1.4346 0 -0.4346
                0      0      0      1  0
              "
            />
          </filter>
        </defs>
      </svg>
      <img
        src="/images/hero-map.webp"
        alt="Briticana Europe and Global Project Experience Map"
        className="briti-royal-hero__map-img"
        style={{ filter: `url(#${filterId})` }}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        width={768}
        height={500}
      />
    </div>
  );
}
