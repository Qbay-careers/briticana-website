"use client";

import { useEffect, useState } from "react";

import type { SiteSettings } from "@/lib/sanity/types";

const DEFAULT_WHATSAPP_NUMBER = "447349075069";
const WHATSAPP_SPOTLIGHT_EVENT = "briti:whatsapp-spotlight";

function resolveWhatsAppHref(settings?: SiteSettings | null): string {
  const rawUrl = settings?.whatsappUrl?.trim();
  if (rawUrl && (rawUrl.startsWith("https://") || rawUrl.startsWith("http://"))) {
    return rawUrl;
  }
  const digitsSource =
    settings?.whatsappNumber?.trim() ||
    settings?.contactNumber?.trim() ||
    DEFAULT_WHATSAPP_NUMBER;
  const digits = digitsSource.replace(/\D/g, "");
  return `https://wa.me/${digits || DEFAULT_WHATSAPP_NUMBER}`;
}

export type FloatingWhatsAppButtonProps = {
  settings?: SiteSettings | null;
};

export default function FloatingWhatsAppButton({ settings }: FloatingWhatsAppButtonProps) {
  const href = resolveWhatsAppHref(settings);
  const [isSpotlight, setIsSpotlight] = useState(false);

  useEffect(() => {
    const handleSpotlight = (event: Event) => {
      const customEvent = event as CustomEvent<{ active?: boolean }>;
      setIsSpotlight(Boolean(customEvent.detail?.active));
    };

    window.addEventListener(WHATSAPP_SPOTLIGHT_EVENT, handleSpotlight);
    return () => {
      window.removeEventListener(WHATSAPP_SPOTLIGHT_EVENT, handleSpotlight);
    };
  }, []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`briti-whatsapp-fab${isSpotlight ? " is-spotlight" : ""}`}
      aria-label="Chat with Briticana on WhatsApp"
      title="Chat on WhatsApp"
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          fill="#25D366"
          d="M16.002 3.2C8.94 3.2 3.2 8.94 3.2 16.002c0 2.275.598 4.492 1.73 6.447L3.24 28.76l6.434-1.688A12.74 12.74 0 0 0 16.002 28.8C23.06 28.8 28.8 23.06 28.8 16.002 28.8 8.94 23.06 3.2 16.002 3.2z"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="#FFFFFF"
          d="M16.002 4C9.383 4 4 9.383 4 16.002c0 2.138.56 4.222 1.622 6.06L4.04 27.96l6.046-1.585A11.95 11.95 0 0 0 16.002 28C22.617 28 28 22.617 28 16.002 28 9.383 22.617 4 16.002 4zm0 21.84a9.82 9.82 0 0 1-5.008-1.37l-.36-.214-3.588.94.958-3.498-.234-.372a9.814 9.814 0 0 1-1.51-5.324C6.16 10.618 10.578 6.2 16.002 6.2c5.42 0 9.84 4.418 9.84 9.802 0 5.424-4.42 9.838-9.84 9.838zm5.398-7.36c-.296-.148-1.75-.864-2.02-.962-.272-.1-.47-.148-.668.148-.198.296-.766.962-.938 1.16-.172.198-.346.222-.642.074-.296-.148-1.25-.46-2.38-1.468-.88-.784-1.474-1.754-1.646-2.05-.172-.296-.018-.456.13-.604.132-.132.296-.346.444-.518.148-.172.198-.296.296-.494.098-.198.05-.37-.024-.518-.074-.148-.668-1.61-.916-2.204-.242-.58-.486-.5-.668-.51-.172-.008-.37-.01-.568-.01-.198 0-.518.074-.79.37-.272.296-1.036 1.012-1.036 2.468s1.06 2.862 1.208 3.06c.148.198 2.086 3.186 5.054 4.468.706.304 1.256.486 1.686.622.708.224 1.352.192 1.862.116.568-.084 1.75-.716 1.996-1.406.246-.692.246-1.284.172-1.408-.074-.122-.272-.196-.568-.344z"
        />
      </svg>
    </a>
  );
}
