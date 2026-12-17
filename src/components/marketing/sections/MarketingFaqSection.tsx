"use client";

import { useState } from "react";

import { marketingImage } from "@/components/marketing/marketingAssetPaths";
import { BRITICANA_FAQ_ITEMS } from "@/lib/faqData";

export default function MarketingFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="faq-area marketing-home-section-y">
      <div className="container mw-1345">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="categories-content position-sticky z-1">
              <h2>
                Frequently <span>asked</span> questions
              </h2>
              <div className="ms-lg-5 d-none d-lg-block">
                <img src={marketingImage("title-shape.webp")} alt="Decorative title underline" />
              </div>
              <div className="d-none d-lg-block shape3 text-center ms-3 position-absolute mt-4">
                <img src={marketingImage("shape3.webp")} alt="Decorative background shape" />
              </div>
              <img
                src={marketingImage("shape4.webp")}
                className="position-absolute top-0 d-none d-lg-inline-block"
                style={{ right: "-30px" }}
                alt="Decorative accent shape"
              />
            </div>
          </div>
          <div className="col-lg-7">
            <div className="accordion faq-wrap" id="accordionExample">
              {BRITICANA_FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={item.id}
                    className={`accordion-item${isOpen ? " active" : ""}`}
                  >
                    <h2 className="accordion-header">
                      <button
                        className={`accordion-button${isOpen ? "" : " collapsed"}`}
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        aria-controls={item.id}
                      >
                        {item.question}
                      </button>
                    </h2>
                    <div
                      id={item.id}
                      className={`accordion-collapse collapse${isOpen ? " show" : ""}`}
                    >
                      <div className="accordion-body">
                        <p>{item.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
